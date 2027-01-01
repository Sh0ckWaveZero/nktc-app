import { addDays, addMonths, addWeeks, endOfMonth, isSameDay, startOfDay, startOfMonth } from 'date-fns';

import { formatFullDateThai, formatLongDateThai, getBuddhistYear, getThaiMonthName } from '@/utils/datetime';
import { getReportDateBounds, getSchoolWeekRange } from '../report-date.utils';

export interface ReportRange {
  startDate: Date;
  endDate: Date;
}
interface PeriodConfig {
  title: string;
  dateUnit: string;
  currentLabel: string;
  /** หน่วยนับ รายสัปดาห์และรายเดือนนับนักเรียนคนเดียวได้หลายครั้ง */
  unit: string;
  shift: (date: Date, amount: number) => Date;
  start: (date: Date) => Date;
  range: (date: Date) => ReportRange;
  label: (date: Date) => string;
}

const weekLabel = (date: Date): string => {
  const { startDate, endDate } = getSchoolWeekRange(date);
  return 'สัปดาห์ที่ ' + formatLongDateThai(startDate) + ' ถึง ' + formatLongDateThai(endDate);
};

export const PERIODS = {
  daily: {
    title: 'รายวัน',
    dateUnit: 'วัน',
    currentLabel: 'วันนี้',
    unit: 'คน',
    shift: addDays,
    start: startOfDay,
    range: (date) => ({ startDate: date, endDate: date }),
    label: (date) => formatFullDateThai(date),
  },
  weekly: {
    title: 'รายสัปดาห์',
    dateUnit: 'สัปดาห์',
    currentLabel: 'สัปดาห์นี้',
    unit: 'ครั้ง',
    shift: addWeeks,
    start: (date) => getSchoolWeekRange(date).startDate,
    range: getSchoolWeekRange,
    label: weekLabel,
  },
  monthly: {
    title: 'รายเดือน',
    dateUnit: 'เดือน',
    currentLabel: 'เดือนนี้',
    unit: 'ครั้ง',
    shift: addMonths,
    start: startOfMonth,
    range: (date) => ({ startDate: startOfMonth(date), endDate: endOfMonth(date) }),
    label: (date) => 'ประจำเดือน ' + getThaiMonthName(date) + ' ' + getBuddhistYear(date),
  },
} satisfies Record<string, PeriodConfig>;

export type ReportPeriod = keyof typeof PERIODS;

/** ช่วงก่อนหน้าและถัดไป เป็น null เมื่อเลื่อนต่อไม่ได้ */
export const getPeriodNavigation = (period: ReportPeriod, date: Date | null) => {
  const { minDate, maxDate } = getReportDateBounds();
  if (!date) return { minDate, maxDate, previous: null, next: null, isCurrent: false };
  const { shift, start }: PeriodConfig = PERIODS[period];
  const previous = shift(date, -1);
  const next = shift(date, 1);
  return {
    minDate,
    maxDate,
    previous: start(date) > minDate ? new Date(Math.max(previous.getTime(), minDate.getTime())) : null,
    next: start(next) <= maxDate ? new Date(Math.min(next.getTime(), maxDate.getTime())) : null,
    isCurrent: isSameDay(start(date), start(maxDate)),
  };
};

const TIME_FORMAT = new Intl.DateTimeFormat('th-TH', { timeStyle: 'medium', timeZone: 'Asia/Bangkok' });
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: '2-digit',
  timeZone: 'Asia/Bangkok',
});

export const getRefreshLabel = (updatedAt?: Date): string =>
  updatedAt ? 'โหลดข้อมูลใหม่ (อัปเดตล่าสุด ' + TIME_FORMAT.format(updatedAt) + ')' : 'โหลดข้อมูลใหม่';

/** `date` เป็นวันที่ตามเวลาไทย รูปแบบ yyyy-MM-dd */
export const getShortDateLabel = (date: string): string => SHORT_DATE_FORMAT.format(new Date(date + 'T12:00:00+07:00'));
