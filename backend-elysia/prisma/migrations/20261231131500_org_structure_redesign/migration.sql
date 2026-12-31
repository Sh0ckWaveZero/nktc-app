-- AlterTable
ALTER TABLE "teacher"
  ADD COLUMN IF NOT EXISTS "admin_position" TEXT,
  ADD COLUMN IF NOT EXISTS "admin_division" TEXT;

-- Backfill executive positions from legacy jobTitle values
UPDATE "teacher"
SET "admin_position" = 'director'
WHERE "jobTitle" = 'ผู้อำนวยการ' AND "admin_position" IS NULL;

UPDATE "teacher"
SET "admin_position" = 'deputy_director'
WHERE "jobTitle" = 'รองผู้อำนวยการ' AND "admin_position" IS NULL;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "teachers_index_admin_position" ON "teacher"("admin_position");

-- AlterTable
ALTER TABLE "department"
  ADD COLUMN IF NOT EXISTS "supervisor_teacher_id" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "departments_index_supervisor_teacher_id" ON "department"("supervisor_teacher_id");

-- AddForeignKey
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'department_supervisor_teacher_id_fkey'
  ) THEN
    ALTER TABLE "department"
      ADD CONSTRAINT "department_supervisor_teacher_id_fkey"
      FOREIGN KEY ("supervisor_teacher_id")
      REFERENCES "teacher"("id")
      ON DELETE SET NULL
      ON UPDATE CASCADE;
  END IF;
END $$;
