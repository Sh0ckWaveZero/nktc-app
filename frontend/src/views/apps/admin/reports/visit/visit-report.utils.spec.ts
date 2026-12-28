import { describe, expect, it } from 'vitest';
import type { AdminVisitSummaryRow } from '@/hooks/queries/useVisits';
import { countVisitTeachers, filterVisitRows, getVisitPercent, isVisitComplete } from './visit-report.utils';

const row = (teacherName: string, recordedStudentCount: number, studentCount: number): AdminVisitSummaryRow => ({
  id: `${teacherName}-${recordedStudentCount}`,
  teacherName,
  visitDate: '2026-12-01',
  departmentName: 'ช่างยนต์',
  classroomName: 'ปวช.1/1',
  recordedStudentCount,
  studentCount,
});

const rows = [row('ครู ก', 20, 20), row('ครู ก', 5, 20), row('ครู ข', 30, 30), row('ครู ค', 0, 0)];

describe('visit report utils', () => {
  it('counts a teacher once, and as complete only when every row is', () => {
    expect(countVisitTeachers(rows)).toEqual({ total: 3, complete: 1 });
  });

  it('never treats a row without students as complete', () => {
    expect(isVisitComplete(rows[3])).toBe(false);
    expect(getVisitPercent(rows[3])).toBe(0);
  });

  it('filters by progress and by teacher or classroom', () => {
    expect(filterVisitRows(rows, '', ['complete'])).toHaveLength(2);
    expect(filterVisitRows(rows, 'ครู ก', ['incomplete'])).toEqual([rows[1]]);
    expect(filterVisitRows(rows, 'ปวช.1/1', [])).toHaveLength(4);
  });
});
