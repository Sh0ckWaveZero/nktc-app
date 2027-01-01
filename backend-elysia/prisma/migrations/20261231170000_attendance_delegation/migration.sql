BEGIN;
-- AlterTable
ALTER TABLE "reportCheckIn" ADD COLUMN     "attendanceDate" DATE,
ADD COLUMN     "delegationId" TEXT,
ADD COLUMN     "recordedAs" TEXT,
ADD COLUMN     "recordedByUserId" TEXT,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "AttendanceDelegation" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "classroomId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "assignedBy" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "closedBy" TEXT,
    "closedReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "AttendanceDelegation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttendanceGrant" (
    "teacherId" TEXT NOT NULL,
    "grantedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AttendanceGrant_pkey" PRIMARY KEY ("teacherId")
);

-- CreateTable
CREATE TABLE "AttendanceAudit" (
    "id" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "reference" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AttendanceAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AttendanceDelegation_academicYearId_classroomId_day_idx" ON "AttendanceDelegation"("academicYearId", "classroomId", "day");

-- CreateIndex
CREATE INDEX "AttendanceDelegation_teacherId_day_idx" ON "AttendanceDelegation"("teacherId", "day");

-- CreateIndex
CREATE INDEX "AttendanceAudit_academicYearId_classroomId_day_idx" ON "AttendanceAudit"("academicYearId", "classroomId", "day");

-- CreateIndex
CREATE UNIQUE INDEX "one_active_delegate" ON "AttendanceDelegation" ("academicYearId","classroomId","day") WHERE status='active';

WITH dated AS (
 SELECT id, ("checkInDate" + interval '7 hours')::date AS day,
 count(*) OVER (PARTITION BY "academicYearId", "classroomId", ("checkInDate" + interval '7 hours')::date) AS copies
 FROM "reportCheckIn"
 WHERE "academicYearId" = current_academic_year()
)
UPDATE "reportCheckIn" r SET "attendanceDate" = dated.day
FROM dated WHERE r.id = dated.id AND dated.copies = 1;

CREATE UNIQUE INDEX "reportCheckIn_academicYearId_classroomId_attendanceDate_key" ON "reportCheckIn"("academicYearId", "classroomId", "attendanceDate");
COMMIT;
