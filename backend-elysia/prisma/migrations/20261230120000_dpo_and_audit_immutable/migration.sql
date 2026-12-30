-- Add DPO contact columns to system_setting
ALTER TABLE "system_setting" ADD COLUMN IF NOT EXISTS "dpo_name" TEXT;
ALTER TABLE "system_setting" ADD COLUMN IF NOT EXISTS "dpo_email" TEXT;
ALTER TABLE "system_setting" ADD COLUMN IF NOT EXISTS "dpo_phone" TEXT;

-- Enforce append-only semantics on audit_log (PDPA & Computer Crime Act integrity)
-- Retention purge script enables deletion only inside its transaction via:
--   SET LOCAL app.allow_audit_purge = 'true';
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

DROP TRIGGER IF EXISTS trg_audit_log_append_only ON "audit_log";
CREATE TRIGGER trg_audit_log_append_only
BEFORE UPDATE OR DELETE ON "audit_log"
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_log_mutation();
