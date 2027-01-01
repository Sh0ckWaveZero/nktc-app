-- Add account security fields for forced password change tracking and inactivity auto-lock
ALTER TABLE "user"
  ADD COLUMN IF NOT EXISTS "password_changed_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "last_login_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "locked_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "locked_reason" TEXT,
  ADD COLUMN IF NOT EXISTS "unlocked_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "unlocked_by" TEXT;

CREATE INDEX IF NOT EXISTS "users_index_locked_at" ON "user"("locked_at");
CREATE INDEX IF NOT EXISTS "users_index_last_login_at" ON "user"("last_login_at");

-- Configurable inactivity lock policy in system_setting
ALTER TABLE "system_setting"
  ADD COLUMN IF NOT EXISTS "inactive_lock_enabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "inactive_lock_days" INTEGER NOT NULL DEFAULT 30,
  ADD COLUMN IF NOT EXISTS "inactive_lock_activated_at" TIMESTAMP(3);

-- Initialize activation baseline so existing accounts are not abruptly locked on deploy day
UPDATE "system_setting"
SET "inactive_lock_activated_at" = CURRENT_TIMESTAMP
WHERE "inactive_lock_activated_at" IS NULL;
