import { formatDateForAPI } from '@/@core/components/mui/date-picker-thai/utils';
import type { PillBarDatum } from '@/@core/components/dashboard/PillBarsChart';
import type { DailyChartDatum } from '@/hooks/queries/useStatistics';

export const FOLLOW_UP_BELOW_RATE = 75;

const ACADEMIC_YEAR_START_MONTH_INDEX = 4;
const RECENT_DAYS = 30;

const shortMonthFormatter = new Intl.DateTimeFormat('th-TH', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const longMonthFormatter = new Intl.DateTimeFormat('th-TH', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export type PeriodPreset = 'year' | 'month' | 'recent';

export const getPresetStartDate = (preset: PeriodPreset, today: Date): Date => {
  if (preset === 'month') {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }

  if (preset === 'recent') {
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() - (RECENT_DAYS - 1));
  }

  const startYear = today.getMonth() >= ACADEMIC_YEAR_START_MONTH_INDEX ? today.getFullYear() : today.getFullYear() - 1;

  return new Date(startYear, ACADEMIC_YEAR_START_MONTH_INDEX, 1);
};

/** The preset the two dates stand for, or `custom` when the user picked their own range. */
export const getActivePreset = (
  startDate: Date | null,
  endDate: Date | null,
  today: Date,
  preferred: PeriodPreset,
): PeriodPreset | 'custom' => {
  if (formatDateForAPI(endDate) !== formatDateForAPI(today)) {
    return 'custom';
  }

  const presets: PeriodPreset[] = [preferred, 'year', 'month', 'recent'];

  return (
    presets.find((preset) => formatDateForAPI(getPresetStartDate(preset, today)) === formatDateForAPI(startDate)) ??
    'custom'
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
