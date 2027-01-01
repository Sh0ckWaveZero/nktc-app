-- CreateTable
CREATE TABLE "LeaderAttendance" (
    "id" TEXT NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "classroomId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "assignedBy" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'assigned',
    "marks" JSONB NOT NULL DEFAULT '{}',
    "feedback" TEXT,
    "submittedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,
    "reportId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeaderAttendance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeaderAttendance_academicYearId_studentId_day_idx" ON "LeaderAttendance"("academicYearId", "studentId", "day");

-- CreateIndex
CREATE INDEX "LeaderAttendance_academicYearId_classroomId_day_idx" ON "LeaderAttendance"("academicYearId", "classroomId", "day");

CREATE UNIQUE INDEX "leader_attendance_open" ON "LeaderAttendance" ("academicYearId","classroomId","day")
WHERE status IN ('assigned','submitted','returned');
