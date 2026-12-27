import { describe, expect, it } from 'vitest';

import { getAttendanceRate, getStudentsToFollowUp, getTopGoodnessStudents } from '../teacher-home.utils';

const report = (counts: Partial<Record<'present' | 'late' | 'leave' | 'absent' | 'internship', number>>) => {
  const ids = (count = 0) => Array.from({ length: count }, (_, index) => `s${index}`);

  return {
    present: ids(counts.present),
    late: ids(counts.late),
    leave: ids(counts.leave),
    absent: ids(counts.absent),
    internship: ids(counts.internship),
    totalChecked: 0,
  };
};

const student = (id: string, goodness: number, badness: number) => ({
  id,
  studentId: id,
  user: { account: { title: 'นาย', firstName: 'ก', lastName: id } },
  _count: { goodnessIndividual: goodness, badnessIndividual: badness },
});

describe('teacher home utils', () => {
  it('reports no attendance rate until someone has been checked in', () => {
    expect(getAttendanceRate(report({}))).toBeNull();
    expect(getAttendanceRate(report({ internship: 3 }))).toBeNull();
  });

  it('counts late students as attending and ignores internships', () => {
    expect(getAttendanceRate(report({ present: 7, late: 1, leave: 1, absent: 1, internship: 5 }))).toBe(80);
  });

  it('lists only students with at least two badness records, most first', () => {
    const rows = getStudentsToFollowUp([student('1', 0, 1), student('2', 0, 2), student('3', 9, 4)]);

    expect(rows.map((row) => [row.id, row.count])).toEqual([
      ['3', 4],
      ['2', 2],
    ]);
  });

  it('returns no students when there are no records', () => {
    expect(getTopGoodnessStudents([student('1', 0, 0)])).toEqual([]);
    expect(getStudentsToFollowUp([])).toEqual([]);
  });
});
