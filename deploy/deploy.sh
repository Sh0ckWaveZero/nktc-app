#!/usr/bin/env bash
set -eu
docker exec -i deploy-backend-1 bun - <<'JS'
import { Client } from "pg";
const c = new Client({connectionString:process.env.DATABASE_URL});
await c.connect();
await c.query("BEGIN READ ONLY");
const result = await c.query("SELECT migration_name, checksum FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name");
for (const row of result.rows) console.log("ARCHIVE_CHECK", row.migration_name, row.checksum);
await c.query("ROLLBACK");
await c.end();
JS
