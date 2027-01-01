import {
  addDays,
  differenceInCalendarDays,
  format,
  isValid,
  isWeekend,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
} from 'date-fns';

import type {
  AcademicCalendarSettings,
  AcademicTerm,
  CalendarEvent,
  CalendarEventCategory,
} from '@/types/apps/academic-calendar';

export const VOCATIONAL_DIPLOMA_WEEKS = 15;
export const VOCATIONAL_CERTIFICATE_WEEKS = 18;

export const CALENDAR_EVENT_CATEGORIES: Record<
  CalendarEventCategory,
  { label: string; color: 'error' | 'info' | 'warning' | 'secondary' }
> = {
  holiday: { label: 'วันหยุด', color: 'error' },
  activity: { label: 'กิจกรรม', color: 'info' },
  exam: { label: 'สอบ', color: 'warning' },
  meeting: { label: 'ประชุม', color: 'secondary' },
};

export interface AcademicWeek {
  number: number;
  start: Date;
  end: Date;
  includesDiploma: boolean;
}

/** สร้างค่าเริ่มต้นที่ยังไม่ระบุวันเปิดเทอมสำหรับปีการศึกษาใหม่ */
export const createEmptyCalendarSettings = (academicYear: number): AcademicCalendarSettings => ({
  academicYear,
  selectedTerm: 1,
  term1Start: '',
  term2Start: '',
  term1Name: `ภาคเรียนที่ 1/${academicYear}`,
  term2Name: `ภาคเรียนที่ 2/${academicYear}`,
  startWeekOnMonday: true,
});

/** ตรวจสอบวันที่รูปแบบ YYYY-MM-DD โดยไม่เปลี่ยนวันตาม timezone */
export const isValidCalendarDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = parseISO(value);
  return isValid(date) && format(date, 'yyyy-MM-dd') === value;
};

/** คืนวันเปิดภาคเรียนที่เลือก */
export const getTermStart = (settings: AcademicCalendarSettings, term: AcademicTerm = settings.selectedTerm): Date =>
  parseISO(term === 1 ? settings.term1Start : settings.term2Start);

/** ชื่อภาคเรียนที่เลือก */
export const getTermName = (settings: AcademicCalendarSettings): string =>
  settings.selectedTerm === 1 ? settings.term1Name : settings.term2Name;

/** คำนวณช่วงเรียนรายสัปดาห์ตามตัวเลือกวันเริ่มสัปดาห์ */
export const getAcademicWeeks = (settings: AcademicCalendarSettings): AcademicWeek[] => {
  const start = getTermStart(settings);
  if (!isValid(start)) return [];
  const anchor = settings.startWeekOnMonday ? startOfWeek(start, { weekStartsOn: 1 }) : start;

  return Array.from({ length: VOCATIONAL_CERTIFICATE_WEEKS }, (_, index) => {
    const weekStart = addDays(anchor, index * 7);
    return {
      number: index + 1,
      start: index === 0 ? start : weekStart,
      end: addDays(weekStart, 6),
      includesDiploma: index < VOCATIONAL_DIPLOMA_WEEKS,
    };
  });
};

/** คืนหมายเลขสัปดาห์ที่เรียน หรือ null เมื่ออยู่นอกภาคเรียน */
export const getAcademicWeekNumber = (settings: AcademicCalendarSettings, date: Date): number | null => {
  const weeks = getAcademicWeeks(settings);
  const day = startOfDay(date);
  if (!weeks.length || day < weeks[0].start || day > weeks[weeks.length - 1].end) return null;
  const anchor = settings.startWeekOnMonday ? startOfWeek(weeks[0].start, { weekStartsOn: 1 }) : weeks[0].start;
  return Math.floor(differenceInCalendarDays(day, anchor) / 7) + 1;
};

/** คำนวณความคืบหน้าระหว่างวันเปิดภาคเรียนและวันสุดท้ายของ ปวช. */
export const getAcademicProgress = (settings: AcademicCalendarSettings, date: Date): number => {
  const weeks = getAcademicWeeks(settings);
  if (!weeks.length) return 0;
  const elapsed = differenceInCalendarDays(startOfDay(date), weeks[0].start) + 1;
  const total = differenceInCalendarDays(weeks[weeks.length - 1].end, weeks[0].start) + 1;
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
};

/** วันเรียนสุดท้ายของสัปดาห์ เสาร์และอาทิตย์เป็นวันหยุดจึงถอยกลับมาเป็นวันศุกร์ */
export const getLastStudyDay = ({ end }: AcademicWeek): Date => {
  let day = end;
  while (isWeekend(day)) day = subDays(day, 1);
  return day;
};

/** สร้างช่องปฏิทินหกแถว เริ่มด้วยวันอาทิตย์ */
export const getCalendarDays = (month: Date): Date[] => {
  const first = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
  return Array.from({ length: 42 }, (_, index) => addDays(first, index));
};

/** ตรวจว่ากิจกรรมครอบคลุมวันที่ที่ระบุหรือไม่ */
export const eventOccursOnDate = (event: CalendarEvent, date: Date): boolean => {
  const dateKey = format(date, 'yyyy-MM-dd');
  return event.startDate <= dateKey && event.endDate >= dateKey;
};

/** วันสำคัญของภาคเรียนที่เลือก แสดงทั้งในช่องปฏิทินและแผงด้านข้าง */
export const getTermMilestones = (settings: AcademicCalendarSettings): { label: string; date: Date }[] => {
  const weeks = getAcademicWeeks(settings);
  if (!weeks.length) return [];
  return [
    { label: 'เปิดภาคเรียน', date: weeks[0].start },
    { label: 'ปวส. เรียนวันสุดท้าย', date: getLastStudyDay(weeks[VOCATIONAL_DIPLOMA_WEEKS - 1]) },
    { label: 'ปวช. เรียนวันสุดท้าย', date: getLastStudyDay(weeks[VOCATIONAL_CERTIFICATE_WEEKS - 1]) },
  ];
};

const TIME_PATTERN = /^([01]?\d|2[0-3])(?:[:.]?([0-5]\d))?$/;

/** จัด 8, 830, 8.30 และ 8:30 เป็น HH:mm ข้อความที่ไม่ใช่เวลาคืนตามเดิม */
export const normalizeTime = (value: string): string => {
  const match = TIME_PATTERN.exec(value.trim());
  return match ? `${match[1].padStart(2, '0')}:${match[2] ?? '00'}` : value.trim();
};

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** ความยาวเป็นนาที หรือ 0 เมื่อไม่มีเวลาครบทั้งสองช่องหรือจัดหลายวัน */
export const getEventMinutes = ({ startDate, endDate, startTime, endTime }: CalendarEvent): number =>
  startTime && endTime && startDate === endDate ? toMinutes(endTime) - toMinutes(startTime) : 0;

/** เช่น 150 นาที เป็น 2 ชม. 30 นาที */
export const formatMinutes = (total: number): string => {
  const [hours, minutes] = [Math.floor(total / 60), total % 60];
  return [hours > 0 && `${hours} ชม.`, minutes > 0 && `${minutes} นาที`].filter(Boolean).join(' ');
};
