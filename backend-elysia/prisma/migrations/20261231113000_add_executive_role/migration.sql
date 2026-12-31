-- Add Executive role (read-only school-wide view for Director / Deputy Directors)
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'Executive';
