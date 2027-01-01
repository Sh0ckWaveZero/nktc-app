import type { AggregatedCheckInReport } from '@/hooks/queries/useCheckIn';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';

export interface AdvisorStudent {
  id: string;
  studentId?: string | null;
  user?: {
    account?: { title?: string | null; firstName?: string | null; lastName?: string | null } | null;
  } | null;
  _count?: { goodnessIndividual?: number; badnessIndividual?: number };
}

export interface AdvisorClassroom {
  id: string;
  name?: string | null;
  students?: AdvisorStudent[];
}

export interface StudentBehaviorRow {
  id: string;
  name: string;
  studentId: string;
  count: number;
}

const BADNESS_FOLLOW_UP_COUNT = 2;
const BEHAVIOR_LIST_LIMIT = 5;

const toRows = (
  students: readonly AdvisorStudent[],
  countKey: 'goodnessIndividual' | 'badnessIndividual',
  minimum: number,
): StudentBehaviorRow[] =>
  students
    .map((student) => {
      const account = student.user?.account;

      return {
        id: student.id,
        name: `${account?.title ?? ''}${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim(),
        studentId: student.studentId ?? '',
        count: student._count?.[countKey] ?? 0,
      };
    })
    .filter((row) => row.count >= minimum)
    .sort((left, right) => right.count - left.count)
    .slice(0, BEHAVIOR_LIST_LIMIT);

export const getStudentsToFollowUp = (students: readonly AdvisorStudent[]) =>
  toRows(students, 'badnessIndividual', BADNESS_FOLLOW_UP_COUNT);

export const getTopGoodnessStudents = (students: readonly AdvisorStudent[]) =>
  toRows(students, 'goodnessIndividual', 1);

/** null หมายถึงวันนี้ยังไม่มีการเช็คชื่อ จึงยังไม่มีอัตราให้แสดง */
export const getAttendanceRate = (report: AggregatedCheckInReport): number | null => {
  const attended = report.present.length + report.late.length;
  const expected = attended + report.leave.length + report.absent.length;

  return expected > 0 ? Math.round((attended / expected) * 100) : null;
};

export const getVisitProgress = (rows: readonly TeacherVisitStudentRow[]) => ({
  total: rows.length,
  visited: rows.filter((row) => row.visitStatus === 'recorded').length,
  screened: rows.filter((row) => (row.visitDetail?.sdqAssessments?.length ?? 0) > 0).length,
});
