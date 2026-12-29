import { THAI_HOLIDAYS } from '@/configs/thai-holidays';
import type { CalendarEvent, CalendarEventFilters } from '@/types/apps/academic-calendar';

const HOLIDAY_EVENTS: CalendarEvent[] = Object.entries(THAI_HOLIDAYS).flatMap(([year, { note, days }]) =>
  days.map(([start, title, end = start]) => ({
    id: `thai-holiday-${year}-${start}`,
    title,
    category: 'holiday' as const,
    startDate: `${year}-${start}`,
    endDate: `${year}-${end}`,
    description: note,
    isPublicHoliday: true,
  })),
);

/**
 * รวมวันหยุดราชการเข้ากับกิจกรรมที่ผู้ใช้บันทึก
 * วันที่ผู้ใช้บันทึกเป็นวันหยุดไว้แล้วจะใช้ของผู้ใช้ จึงไม่แสดงซ้ำ
 */
export const withThaiHolidays = (
  events: CalendarEvent[],
  { from, to, startsFrom, limit }: CalendarEventFilters,
): CalendarEvent[] => {
  const savedHolidays = events.filter(({ category }) => category === 'holiday');
  const holidays = HOLIDAY_EVENTS.filter(
    ({ startDate, endDate }) =>
      (!from || endDate >= from) &&
      (!to || startDate <= to) &&
      (!startsFrom || startDate >= startsFrom) &&
      !savedHolidays.some((saved) => saved.startDate <= startDate && saved.endDate >= endDate),
  );
  return [...holidays, ...events].sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, limit);
};
