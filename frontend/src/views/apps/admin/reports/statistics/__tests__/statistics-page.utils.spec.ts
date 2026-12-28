import { describe, expect, it } from 'vitest';
import type { DailyChartDatum } from '@/hooks/queries/useStatistics';
import {
  countFollowUpDays,
  getActivePreset,
  getLowestDay,
  getMonthlyBars,
  getPresetStartDate,
} from '../statistics-page.utils';

const day = (date: string, present: number, checkedRecords: number): DailyChartDatum => ({
  date,
  present,
  checkedRecords,
  attendanceRate: (present / checkedRecords) * 100,
  absent: checkedRecords - present,
  late: 0,
  leave: 0,
  internship: 0,
});

const days = [day('2026-11-02', 90, 100), day('2026-11-03', 5, 10), day('2026-12-01', 80, 100)];

describe('statistics page utils', () => {
  it('starts the academic year in May of the year before when today is before May', () => {
    expect(getPresetStartDate('year', new Date(2027, 1, 10))).toEqual(new Date(2026, 4, 1));
    expect(getPresetStartDate('year', new Date(2026, 4, 1))).toEqual(new Date(2026, 4, 1));
  });

  it('counts today as one of the 30 recent days', () => {
    expect(getPresetStartDate('recent', new Date(2026, 11, 30))).toEqual(new Date(2026, 11, 1));
  });

  it('reports a custom range, and keeps the chosen preset when two share a start date', () => {
    const today = new Date(2026, 11, 30);
    const start = new Date(2026, 11, 1);

    expect(getActivePreset(start, today, today, 'recent')).toBe('recent');
    expect(getActivePreset(start, today, today, 'month')).toBe('month');
    expect(getActivePreset(new Date(2026, 11, 5), today, today, 'month')).toBe('custom');
    expect(getActivePreset(start, new Date(2026, 11, 20), today, 'month')).toBe('custom');
  });

  it('weights a month by its records', () => {
    const bars = getMonthlyBars(days);

    expect(bars).toHaveLength(2);
    expect(bars[0].value).toBeCloseTo((95 / 110) * 100);
    expect(bars[1].value).toBe(80);
  });

  it('finds the lowest day and the days under the follow-up rate', () => {
    expect(getLowestDay(days)?.date).toBe('2026-11-03');
    expect(getLowestDay([])).toBeNull();
    expect(countFollowUpDays(days)).toBe(1);
  });
});
