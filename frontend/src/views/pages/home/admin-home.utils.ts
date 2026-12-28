import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import type { PillBarDatum } from '@/@core/components/dashboard/PillBarsChart';
import type { LabelledBarTone } from '@/@core/components/dashboard/LabelledBars';
import type { DailyBreakdownDatum, StudentCheckInTotals, TeacherActivityDetail } from '@/hooks/queries/useStatistics';
import type { AdminVisitSummaryRow } from '@/hooks/queries/useVisits';

const HIGHLIGHT_LIMIT = 5;

const numberFormatter = new Intl.NumberFormat('th-TH');
const displayDateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});

export const formatCount = (value?: number) => (value === undefined ? '-' : numberFormatter.format(value));

export const formatDisplayDate = (value?: string | null) => {
  if (!value) {
    return '-';
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return displayDateFormatter.format(parsedDate);
};

export const getAdminVisitRecordedAt = (value: { latestRecordedAt?: string; visitDate: string }) => {
  return value.latestRecordedAt || value.visitDate;
};

export const getErrorMessage = (error: unknown, fallbackMessage: string) => {
  if (typeof error === 'object' && error !== null) {
    const response =
      'response' in error ? (error as { response?: { data?: { message?: unknown } } }).response : undefined;

    if (typeof response?.data?.message === 'string') {
      return response.data.message;
    }

    const errorMessage = 'message' in error ? (error as { message?: unknown }).message : undefined;

    if (typeof errorMessage === 'string') {
      return errorMessage;
    }
  }

  return fallbackMessage;
};

export const getTeacherHighlights = (teachers: readonly TeacherActivityDetail[]) =>
  teachers
    .toSorted((left, right) => {
      if (right.checkInCount !== left.checkInCount) {
        return right.checkInCount - left.checkInCount;
      }

      return (right.lastCheckInDate || '').localeCompare(left.lastCheckInDate || '');
    })
    .slice(0, HIGHLIGHT_LIMIT);

export const getDailyHighlights = (dailyBreakdown: readonly DailyBreakdownDatum[]) => {
  const sortedByAttendance = dailyBreakdown.toSorted((left, right) => left.attendanceRate - right.attendanceRate);

  return { bestDay: sortedByAttendance.at(-1) ?? null, worstDay: sortedByAttendance[0] ?? null };
};

export const getRecentVisitRows = (visitRows: readonly AdminVisitSummaryRow[]) =>
  visitRows
    .toSorted(
      (left, right) =>
        new Date(getAdminVisitRecordedAt(right)).getTime() - new Date(getAdminVisitRecordedAt(left)).getTime(),
    )
    .slice(0, HIGHLIGHT_LIMIT);

export interface StudentStatusRow {
  id: keyof StudentCheckInTotals;
  label: string;
  value: number;
  color: LabelledBarTone;
}

export interface StudentStatusShareRow extends StudentStatusRow {
  share: number;
}

const STUDENT_STATUSES: { id: keyof StudentCheckInTotals; label: string; color: LabelledBarTone }[] = [
  { id: 'present', label: 'มา', color: 'success' },
  { id: 'late', label: 'สาย', color: 'warning' },
  { id: 'leave', label: 'ลา', color: 'info' },
  { id: 'absent', label: 'ขาด', color: 'error' },
  { id: 'internship', label: 'ฝึกงาน', color: 'secondary' },
];

export const getStatusRows = (totals?: StudentCheckInTotals): StudentStatusRow[] =>
  STUDENT_STATUSES.map(({ id, label, color }) => ({ id, label, color, value: totals?.[id] ?? 0 }));

export const getStatusShares = (totals?: StudentCheckInTotals): StudentStatusShareRow[] => {
  const rows = getStatusRows(totals);
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  return rows.map((row) => ({ ...row, share: total > 0 ? Math.round((row.value / total) * 10000) / 100 : 0 }));
};

export const getInactiveTeachers = (teachers: readonly TeacherActivityDetail[], limit: number): TeacherActivityDetail[] =>
  teachers.filter((teacher) => !teacher.isActive).slice(0, limit);

export const getNameInitial = (name: string): string => Array.from(name.trim())[0] ?? '';

export const getDailyBars = (dailyBreakdown: readonly DailyBreakdownDatum[]): PillBarDatum[] =>
  dailyBreakdown.map((datum) => {
    const day = new Date(`${datum.date}T00:00:00`);

    return { label: String(day.getDate()), title: formatThaiDate(day), value: datum.attendanceRate };
  });
