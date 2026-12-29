import { isWeekend, parseISO } from 'date-fns';
import { describe, expect, it } from 'vitest';

import type { CalendarEvent } from '@/types/apps/academic-calendar';

import { isValidCalendarDate } from '../academic-calendar';
import { withThaiHolidays } from '../thai-holidays';

const saved = (startDate: string, category: CalendarEvent['category']): CalendarEvent => ({
  id: 'saved',
  title: 'ที่บันทึกไว้',
  category,
  startDate,
  endDate: startDate,
  description: null,
});

describe('Thai public holidays', () => {
  it('has valid, unique dates for 2568 to 2570, with every substitute on a weekday', () => {
    const all = withThaiHolidays([], {});
    expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
    for (const year of ['2025', '2026', '2027'])
      expect(all.filter(({ startDate }) => startDate.startsWith(year)).length).toBeGreaterThan(15);
    for (const { title, startDate, endDate } of all) {
      expect(isValidCalendarDate(startDate) && isValidCalendarDate(endDate) && startDate <= endDate).toBe(true);
      if (title.includes('ชดเชย') || title.includes('กรณีพิเศษ')) expect(isWeekend(parseISO(startDate))).toBe(false);
    }
  });

  it('includes a holiday that overlaps the range and applies the limit after merging', () => {
    const range = { from: '2026-04-15', to: '2026-04-30' };
    expect(withThaiHolidays([], range).map(({ title }) => title)).toEqual(['วันสงกรานต์']);
    const upcoming = withThaiHolidays([saved('2026-12-08', 'exam')], { startsFrom: '2026-12-06', limit: 2 });
    expect(upcoming.map(({ startDate }) => startDate)).toEqual(['2026-12-07', '2026-12-08']);
  });

  it('gives way to a holiday the college saved, but not to other events', () => {
    const range = { from: '2026-08-12', to: '2026-08-12' };
    expect(withThaiHolidays([saved('2026-08-12', 'holiday')], range)).toHaveLength(1);
    expect(withThaiHolidays([saved('2026-08-12', 'activity')], range)).toHaveLength(2);
  });

  it('says that the 2570 list still waits for the cabinet', () => {
    const [newYear] = withThaiHolidays([], { from: '2027-01-01', to: '2027-01-01' });
    expect(newYear.description).toContain('รอมติคณะรัฐมนตรี');
  });
});
