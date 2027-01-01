import { formatDateForAPI } from '@/@core/components/mui/date-picker-thai/utils';
import type { PillBarDatum } from '@/@core/components/dashboard/PillBarsChart';
import type { DailyChartDatum } from '@/hooks/queries/useStatistics';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';

export const FOLLOW_UP_BELOW_RATE = 75;
export const MIN_DAILY_RECORD_RATIO = 0.25;

const ACADEMIC_YEAR_START_MONTH_INDEX = 4;
const RECENT_DAYS = 30;
const SUNDAY_INDEX = 0;
const SATURDAY_INDEX = 6;

const shortMonthFormatter = new Intl.DateTimeFormat('th-TH', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const longMonthFormatter = new Intl.DateTimeFormat('th-TH', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export type PeriodPreset = 'year' | 'term1' | 'term2' | 'month' | 'recent';

export type TermRangeSettings = Pick<AcademicCalendarSettings, 'term1Start' | 'term2Start'>;

export interface PresetDateRange {
  start: Date;
  end: Date;
}

const parseLocalDate = (dateKey: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
};

export const getPresetStartDate = (preset: Exclude<PeriodPreset, 'term1' | 'term2'>, today: Date): Date => {
  if (preset === 'month') {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }

  if (preset === 'recent') {
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() - (RECENT_DAYS - 1));
  }

  const startYear = today.getMonth() >= ACADEMIC_YEAR_START_MONTH_INDEX ? today.getFullYear() : today.getFullYear() - 1;

  return new Date(startYear, ACADEMIC_YEAR_START_MONTH_INDEX, 1);
};

export const getPresetDateRange = (
  preset: PeriodPreset,
  today: Date,
  calendarSettings?: TermRangeSettings | null,
): PresetDateRange | null => {
  if (preset === 'term1') {
    const start = calendarSettings ? parseLocalDate(calendarSettings.term1Start) : null;
    const term2Start = calendarSettings ? parseLocalDate(calendarSettings.term2Start) : null;
    if (!start || !term2Start) return null;
    const dayBeforeTerm2 = new Date(term2Start.getFullYear(), term2Start.getMonth(), term2Start.getDate() - 1);
    const end = dayBeforeTerm2.getTime() < today.getTime() ? dayBeforeTerm2 : today;
    return { start, end: end.getTime() < start.getTime() ? start : end };
  }
  if (preset === 'term2') {
    const start = calendarSettings ? parseLocalDate(calendarSettings.term2Start) : null;
    if (!start) return null;
    return { start, end: today.getTime() < start.getTime() ? start : today };
  }
  return { start: getPresetStartDate(preset, today), end: today };
};

/** The preset the two dates stand for, or `custom` when the user picked their own range. */
export const getActivePreset = (
  startDate: Date | null,
  endDate: Date | null,
  today: Date,
  preferred: PeriodPreset,
  calendarSettings?: TermRangeSettings | null,
): PeriodPreset | 'custom' => {
  const startKey = formatDateForAPI(startDate);
  const endKey = formatDateForAPI(endDate);
  const presets: PeriodPreset[] = [preferred, 'year', 'term1', 'term2', 'month', 'recent'];

  return (
    presets.find((preset) => {
      const range = getPresetDateRange(preset, today, calendarSettings);
      return Boolean(range && formatDateForAPI(range.start) === startKey && formatDateForAPI(range.end) === endKey);
    }) ?? 'custom'
  );
};

/** Months are weighted by their records, so a day with few check-ins does not count as much as a full one. */
export const getMonthlyBars = (dailyData: readonly DailyChartDatum[]): PillBarDatum[] => {
  const months = new Map<string, { present: number; checkedRecords: number }>();

  for (const day of dailyData) {
    const key = day.date.slice(0, 7);
    const month = months.get(key) ?? { present: 0, checkedRecords: 0 };

    months.set(key, {
      present: month.present + day.present,
      checkedRecords: month.checkedRecords + day.checkedRecords,
    });
  }

  return Array.from(months, ([key, month]) => {
    const date = new Date(`${key}-01T00:00:00Z`);

    return {
      label: shortMonthFormatter.format(date),
      title: longMonthFormatter.format(date),
      value: month.checkedRecords > 0 ? (month.present / month.checkedRecords) * 100 : 0,
    };
  });
};

export const getLowestDay = (dailyData: readonly DailyChartDatum[]): DailyChartDatum | null =>
  dailyData.reduce<DailyChartDatum | null>(
    (lowest, day) => (lowest === null || day.attendanceRate < lowest.attendanceRate ? day : lowest),
    null,
  );

export const countFollowUpDays = (dailyData: readonly DailyChartDatum[]): number =>
  dailyData.filter((day) => day.attendanceRate < FOLLOW_UP_BELOW_RATE).length;

const isWeekendDate = (dateKey: string): boolean => {
  const dayOfWeek = new Date(`${dateKey}T00:00:00Z`).getUTCDay();
  return dayOfWeek === SUNDAY_INDEX || dayOfWeek === SATURDAY_INDEX;
};

const getMedian = (values: readonly number[]): number => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
};

export interface RepresentativeDailyResult {
  data: DailyChartDatum[];
  excludedCount: number;
}

/** Excludes weekends and abnormally low check-in days so spikes and drops from sparse reports do not distort trends. */
export const getRepresentativeDailyData = (dailyData: readonly DailyChartDatum[]): RepresentativeDailyResult => {
  const weekdays = dailyData.filter((day) => !isWeekendDate(day.date));
  if (weekdays.length === 0) {
    return { data: [...dailyData], excludedCount: 0 };
  }
  const threshold = getMedian(weekdays.map((day) => day.checkedRecords)) * MIN_DAILY_RECORD_RATIO;
  const representative = weekdays.filter((day) => day.checkedRecords >= threshold);
  return {
    data: representative,
    excludedCount: dailyData.length - representative.length,
  };
};
