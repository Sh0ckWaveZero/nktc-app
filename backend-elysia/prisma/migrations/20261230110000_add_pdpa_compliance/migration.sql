-- Add must_change_password flag to user table
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "must_change_password" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable: data_consent (PDPA consent management)
CREATE TABLE IF NOT EXISTS "data_consent" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "policy_version" TEXT NOT NULL,
    "granted" BOOLEAN NOT NULL,
    "granted_by_role" TEXT,
    "guardian_note" TEXT,
    "ip_addr" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "data_consent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "data_consent_user_id_purpose_key" ON "data_consent"("user_id", "purpose");
CREATE INDEX IF NOT EXISTS "data_consent_user_id_idx" ON "data_consent"("user_id");

-- CreateTable: data_subject_request (PDPA DSAR workflow)
CREATE TABLE IF NOT EXISTS "data_subject_request" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reason" TEXT,
    "admin_note" TEXT,
    "handled_by" TEXT,
    "handled_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "data_subject_request_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "data_subject_request_user_id_idx" ON "data_subject_request"("user_id");
CREATE INDEX IF NOT EXISTS "data_subject_request_status_idx" ON "data_subject_request"("status");

-- AddForeignKey
ALTER TABLE "data_consent"
  ADD CONSTRAINT "data_consent_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "data_subject_request"
  ADD CONSTRAINT "data_subject_request_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
