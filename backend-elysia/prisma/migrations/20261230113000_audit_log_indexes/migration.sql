-- Add indexes for PDPA audit log querying and retention cleanup
CREATE INDEX IF NOT EXISTS "audit_log_created_at_idx" ON "audit_log"("created_at");
CREATE INDEX IF NOT EXISTS "audit_log_action_idx" ON "audit_log"("action");
CREATE INDEX IF NOT EXISTS "audit_log_created_by_idx" ON "audit_log"("createdBy");
CREATE INDEX IF NOT EXISTS "audit_log_record_id_idx" ON "audit_log"("recordId");
