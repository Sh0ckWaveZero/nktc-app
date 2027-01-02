#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="$ROOT_DIR/deploy"
TARGET="${1:-x86}"
ACTION="${2:-deploy}"

log() {
  printf '[deploy] %s\n' "$1"
}

fail() {
  printf '[deploy] %s\n' "$1" >&2
  exit 1
}

require_file() {
  local file_path="$1"

  [[ -f "$file_path" ]] || fail "Missing required file: $file_path"
}

detect_compose() {
  if command -v podman-compose >/dev/null 2>&1; then
    CONTAINER_BIN="podman"
    COMPOSE_BIN=("podman-compose")
    return
  fi

  if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    CONTAINER_BIN="docker"
    COMPOSE_BIN=("docker" "compose")
    return
  fi

  if command -v podman >/dev/null 2>&1 && podman compose version >/dev/null 2>&1; then
    CONTAINER_BIN="podman"
    COMPOSE_BIN=("podman" "compose")
    return
  fi

  fail "No supported compose provider found. Install podman-compose, docker compose, or podman compose."
}

compose() {
  "${COMPOSE_BIN[@]}" "${COMPOSE_FILES[@]}" "$@"
}

ensure_network() {
  if "$CONTAINER_BIN" network inspect app-net >/dev/null 2>&1; then
    log "Network app-net already exists"
    return
  fi

  log "Creating shared network app-net"
  "$CONTAINER_BIN" network create app-net >/dev/null
}

build() {
  log "Building images for target: $TARGET"
  compose build
}

migrate() {
  [[ "${GITHUB_EVENT_NAME:-}" == workflow_dispatch && "${DEPLOY_REF:-}" == "$(git rev-parse HEAD)" ]] ||
    fail "This reviewed deployment requires a manual run pinned to its commit"
  [[ "${GITHUB_SHA:-}" == 469f4862d95da81dbb3c76ba12996d8fd4830805 ]] ||
    fail "Unexpected release base"
  [[ "$(git rev-parse HEAD:backend-elysia/prisma/migrations)" == d63b432fa41d5b266ea0f6070583637e75c305df ]] ||
    fail "Migration set differs from the reviewed release"
  log "Checking reviewed legacy migrations in read-only mode"
  compose run --rm -e NKTC_ALLOW_REVIEWED_LEGACY_MIGRATIONS=true backend bun prisma/deploy-migrations.ts --check-only
  log "Applying reviewed legacy migrations"
  compose run --rm -e NKTC_ALLOW_REVIEWED_LEGACY_MIGRATIONS=true backend bun run prisma:migrate:deploy
}

encrypt_id_cards() {
  log "Running idCard encryption migration (idempotent)"
  compose run --rm backend bun dist/scripts/encrypt-id-cards.js --confirm
}

migrate_baseline() {
  log "Marking baseline migration as applied (first-time setup only)"
  compose run --rm backend bunx --bun prisma migrate resolve --applied 20260101000000_baseline
  log "Running prisma migrate deploy"
  compose run --rm backend bun run prisma:migrate:deploy
}

up() {
  log "Starting services"
  compose up -d --no-build
}

down() {
  log "Stopping services"
  compose down
}

status() {
  compose ps
}

logs() {
  compose logs -f
}

case "$TARGET" in
  x86)
    COMPOSE_FILES=("-f" "$DEPLOY_DIR/compose.app.yml" "-f" "$DEPLOY_DIR/compose.x86.override.yml")
    ;;
  pi4)
    COMPOSE_FILES=("-f" "$DEPLOY_DIR/compose.app.yml" "-f" "$DEPLOY_DIR/compose.pi4.override.yml")
    ;;
  *)
    fail "Unknown target: $TARGET. Use x86 or pi4."
    ;;
esac

require_file "$DEPLOY_DIR/env/frontend.env"
require_file "$DEPLOY_DIR/env/backend.env"
detect_compose

case "$ACTION" in
  deploy)
    ensure_network
    build
    migrate
    encrypt_id_cards
    up
    status
    ;;
  build)
    ensure_network
    build
    ;;
  migrate)
    ensure_network
    migrate
    ;;
  encrypt-id-cards)
    ensure_network
    encrypt_id_cards
    ;;
  up)
    ensure_network
    up
    status
    ;;
  down)
    down
    ;;
  ps)
    status
    ;;
  logs)
    logs
    ;;
  migrate:baseline)
    ensure_network
    migrate_baseline
    ;;
  *)
    fail "Unknown action: $ACTION. Use deploy, build, migrate, encrypt-id-cards, migrate:baseline, up, down, ps, or logs."
    ;;
esac
