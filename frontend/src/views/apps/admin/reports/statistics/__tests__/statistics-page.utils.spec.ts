import { describe, expect, it } from 'vitest';
import type { DailyChartDatum } from '@/hooks/queries/useStatistics';
import {
  countFollowUpDays,
  getActivePreset,
  getLowestDay,
  getMonthlyBars,
  getPresetDateRange,
  getPresetStartDate,
  getRepresentativeDailyData,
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

  it('supports term1 and term2 presets from academic calendar settings', () => {
    const today = new Date(2026, 11, 30);
    const settings = { term1Start: '2026-05-18', term2Start: '2026-10-26' };

    const term1 = getPresetDateRange('term1', today, settings);
    const term2 = getPresetDateRange('term2', today, settings);

    expect(term1).toEqual({ start: new Date(2026, 4, 18), end: new Date(2026, 9, 25) });
    expect(term2).toEqual({ start: new Date(2026, 9, 26), end: today });
    expect(getActivePreset(term1?.start ?? null, term1?.end ?? null, today, 'year', settings)).toBe('term1');
    expect(getActivePreset(term2?.start ?? null, term2?.end ?? null, today, 'year', settings)).toBe('term2');
    expect(getPresetDateRange('term1', today, null)).toBeNull();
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

  it('excludes weekends and sparse weekday reports relative to weekday median', () => {
    const sample = [
      day('2026-06-25', 545, 1000), // Thu
      day('2026-06-26', 517, 900), // Fri
      day('2026-06-27', 1, 1), // Sat (weekend)
      day('2026-06-28', 0, 14), // Sun (weekend)
      day('2026-06-29', 409, 920), // Mon
      day('2026-06-30', 30, 100), // Tue (sparse: 100 < 920 * 0.25 = 230)
    ];

    const result = getRepresentativeDailyData(sample);

    expect(result.data.map((item) => item.date)).toEqual(['2026-06-25', '2026-06-26', '2026-06-29']);
    expect(result.excludedCount).toBe(3);
  });

  it('falls back to all records when only weekend days exist or returns empty for no data', () => {
    const weekendOnly = [day('2026-06-28', 0, 14)];

    expect(getRepresentativeDailyData(weekendOnly)).toEqual({ data: weekendOnly, excludedCount: 0 });
    expect(getRepresentativeDailyData([])).toEqual({ data: [], excludedCount: 0 });
  });
});
