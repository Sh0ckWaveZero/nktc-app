import { describe, expect, it } from 'vitest';
import type { DailyBreakdownDatum, TeacherActivityDetail } from '@/hooks/queries/useStatistics';
import { getDailyBars, getInactiveTeachers, getNameInitial, getStatusRows, getStatusShares } from '../admin-home.utils';

const dailyDatum = (date: string, attendanceRate: number): DailyBreakdownDatum => ({
  date,
  attendanceRate,
  checkedRecords: 300,
  present: 290,
  absent: 4,
  late: 4,
  leave: 2,
  internship: 0,
  totalStudents: 320,
});

const teacher = (
  teacherDbId: string,
  overrides: Partial<TeacherActivityDetail> = {},
): TeacherActivityDetail => ({
  teacherDbId,
  teacherId: `T${teacherDbId}`,
  teacherName: `ครู${teacherDbId}`,
  department: 'แผนกวิชาทั่วไป',
  program: null,
  checkInCount: 10,
  lastCheckInDate: '2026-12-28',
  isActive: true,
  ...overrides,
});

describe('getDailyBars', () => {
  it('maps each day to the day-of-month label, the Thai date title and the attendance rate', () => {
    expect(
      getDailyBars([dailyDatum('2026-12-27', 90.5), dailyDatum('2026-12-28', 95.5)]),
    ).toEqual([
      { label: '27', title: '27 ธันวาคม 2569', value: 90.5 },
      { label: '28', title: '28 ธันวาคม 2569', value: 95.5 },
    ]);
  });

  it('returns no bars without data', () => {
    expect(getDailyBars([])).toEqual([]);
  });
});

describe('getStatusRows', () => {
  it('lists every status with zero values when totals are missing', () => {
    expect(getStatusRows()).toEqual([
      { id: 'present', label: 'มา', value: 0, color: 'success' },
      { id: 'late', label: 'สาย', value: 0, color: 'warning' },
      { id: 'leave', label: 'ลา', value: 0, color: 'info' },
      { id: 'absent', label: 'ขาด', value: 0, color: 'error' },
      { id: 'internship', label: 'ฝึกงาน', value: 0, color: 'secondary' },
    ]);
  });

  it('reads each value from the totals in the fixed order', () => {
    expect(
      getStatusRows({ present: 4000, late: 60, leave: 30, absent: 20, internship: 10 }).map((row) => row.value),
    ).toEqual([4000, 60, 30, 20, 10]);
  });
});

describe('getStatusShares', () => {
  it('rounds each share to two decimals of the total', () => {
    expect(getStatusShares({ present: 10, late: 5, leave: 5, absent: 0, internship: 0 }).map((row) => row.share)).toEqual([
      50, 25, 25, 0, 0,
    ]);
    expect(getStatusShares({ present: 1, late: 2, leave: 0, absent: 0, internship: 0 }).map((row) => row.share)).toEqual([
      33.33, 66.67, 0, 0, 0,
    ]);
  });

  it('falls back to zero shares when the total is zero', () => {
    expect(getStatusShares().every((row) => row.share === 0)).toBe(true);
    expect(getStatusShares({ present: 0, late: 0, leave: 0, absent: 0, internship: 0 }).every((row) => row.share === 0)).toBe(
      true,
    );
  });
});

describe('getInactiveTeachers', () => {
  it('keeps the order of inactive teachers and slices to the limit', () => {
    const teachers = [
      teacher('t-1'),
      teacher('t-2', { isActive: false }),
      teacher('t-3', { isActive: false }),
      teacher('t-4', { isActive: false }),
    ];

    expect(getInactiveTeachers(teachers, 2).map((row) => row.teacherDbId)).toEqual(['t-2', 't-3']);
    expect(getInactiveTeachers(teachers, 6).map((row) => row.teacherDbId)).toEqual(['t-2', 't-3', 't-4']);
    expect(getInactiveTeachers([], 6)).toEqual([]);
  });
});

describe('getNameInitial', () => {
  it('returns the first grapheme of the trimmed name', () => {
    expect(getNameInitial('สมชาย ใจดี')).toBe('ส');
    expect(getNameInitial('  อารีรักษ์ ')).toBe('อ');
  });

  it('returns an empty string without a name', () => {
    expect(getNameInitial('')).toBe('');
    expect(getNameInitial('   ')).toBe('');
  });
});
