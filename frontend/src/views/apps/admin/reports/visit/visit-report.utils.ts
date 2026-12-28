import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import type { AdminVisitSummaryRow } from '@/hooks/queries/useVisits';

/** รายการว่างคือไม่กรอง */
export type VisitProgressFilter = ('incomplete' | 'complete')[];

const visitDateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const numberFormatter = new Intl.NumberFormat('th-TH');

export const getRecordedAt = (row: AdminVisitSummaryRow) => row.latestRecordedAt || row.visitDate;

export const formatVisitDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);

  if (!year || !month || !day) {
    return value;
  }

  return visitDateFormatter.format(new Date(Date.UTC(year, month - 1, day)));
};

export const formatStudentProgress = (recordedStudentCount: number, totalStudentCount: number) =>
  `${numberFormatter.format(recordedStudentCount)}/${numberFormatter.format(totalStudentCount)} คน`;

export const isVisitComplete = (row: AdminVisitSummaryRow) =>
  row.studentCount > 0 && row.recordedStudentCount >= row.studentCount;

export const getVisitPercent = (row: AdminVisitSummaryRow) =>
  row.studentCount > 0 ? Math.min((row.recordedStudentCount / row.studentCount) * 100, 100) : 0;

/** A teacher with classrooms in two departments has two rows, and is complete only when both are. */
export const countVisitTeachers = (rows: readonly AdminVisitSummaryRow[]) => {
  const teachers = new Set(rows.map((row) => row.teacherName));
  const incomplete = new Set(rows.filter((row) => !isVisitComplete(row)).map((row) => row.teacherName));

  return { total: teachers.size, complete: teachers.size - incomplete.size };
};

export const filterVisitRows = (
  rows: readonly AdminVisitSummaryRow[],
  search: string,
  progress: VisitProgressFilter,
) => {
  const keyword = search.trim().toLowerCase();

  return rows.filter(
    (row) =>
      matchesFacet(progress, isVisitComplete(row) ? 'complete' : 'incomplete') &&
      (row.teacherName.toLowerCase().includes(keyword) || row.classroomName.toLowerCase().includes(keyword)),
  );
};
