-- Link each department to an optional head teacher (Teacher role kept intact)
ALTER TABLE "department"
  ADD COLUMN IF NOT EXISTS "head_teacher_id" TEXT;

CREATE INDEX IF NOT EXISTS "departments_index_head_teacher_id" ON "department"("head_teacher_id");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'department_head_teacher_id_fkey'
  ) THEN
    ALTER TABLE "department"
      ADD CONSTRAINT "department_head_teacher_id_fkey"
      FOREIGN KEY ("head_teacher_id") REFERENCES "teacher"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
