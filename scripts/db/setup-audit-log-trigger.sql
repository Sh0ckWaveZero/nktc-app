-- =============================================================================
-- Standalone PostgreSQL Script: Append-Only Trigger for audit_log
-- Purpose: Prevent accidental or unauthorized UPDATE / DELETE on audit_log
--          (PDPA B.E. 2562 & Computer Crime Act B.E. 2560 compliance)
-- Usage:
--   psql "$DATABASE_URL" -f scripts/db/setup-audit-log-trigger.sql
--   or: cd backend-elysia && bunx prisma db execute --file ../scripts/db/setup-audit-log-trigger.sql
-- Safe to re-run (idempotent).
-- =============================================================================

-- 1. Create or replace the guard function
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF current_setting('app.allow_audit_redact', true) = 'true' THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'audit_log is append-only; UPDATE is prohibited';
  END IF;

  IF TG_OP = 'DELETE' THEN
    IF current_setting('app.allow_audit_purge', true) = 'true' THEN
      RETURN OLD;
    END IF;
    RAISE EXCEPTION 'audit_log is append-only; DELETE is prohibited without retention purge context';
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 2. Re-create trigger on audit_log
DROP TRIGGER IF EXISTS trg_audit_log_append_only ON "audit_log";
CREATE TRIGGER trg_audit_log_append_only
BEFORE UPDATE OR DELETE ON "audit_log"
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_log_mutation();

-- 3. Verify trigger installation
SELECT
  tgname AS trigger_name,
  tgrelid::regclass AS table_name,
  tgenabled AS enabled_state
FROM pg_trigger
WHERE tgname = 'trg_audit_log_append_only';
