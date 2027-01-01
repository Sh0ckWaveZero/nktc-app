import {
  AccountClock,
  Briefcase,
  CalendarRange,
  CheckCircleOutline,
  CloseCircleOutline,
} from '@/@core/components/icon/lucide';

const ACTIVITY_STATUSES = [
  ['present', 'เข้าร่วม'],
  ['absent', 'ไม่เข้าร่วม'],
] as const;
const ATTENDANCE_STATUSES = [
  ['present', 'มาเรียน'],
  ['absent', 'ขาดเรียน'],
  ['leave', 'ลา'],
  ['late', 'มาสาย'],
  ['internship', 'ฝึกงาน'],
] as const;

export type StatusKey = (typeof ATTENDANCE_STATUSES)[number][0];
export type ReportStatuses = typeof ACTIVITY_STATUSES | typeof ATTENDANCE_STATUSES;

export const getStatuses = (isActivity: boolean): ReportStatuses =>
  isActivity ? ACTIVITY_STATUSES : ATTENDANCE_STATUSES;

export const STATUS_STYLE = {
  present: [CheckCircleOutline, 'success'],
  absent: [CloseCircleOutline, 'error'],
  leave: [CalendarRange, 'info'],
  late: [AccountClock, 'warning'],
  internship: [Briefcase, 'primary'],
} as const;

export const numberFormat = new Intl.NumberFormat('th-TH');
export const percentFormat = new Intl.NumberFormat('th-TH', { style: 'percent', maximumFractionDigits: 2 });

export const rowStyle = (isActivity: boolean) => ({
  display: 'grid',
  gridTemplateColumns: isActivity
    ? { xs: 'repeat(2,minmax(0,1fr))', md: 'minmax(215px,2fr) repeat(3,minmax(0,1fr))' }
    : { xs: 'repeat(5, minmax(0, 1fr))', md: 'minmax(215px, 2.6fr) repeat(6, minmax(0, 1fr))' },
  alignItems: 'center',
  px: { xs: 2, sm: 5 },
  py: 2.5,
  rowGap: 3,
  fontVariantNumeric: 'tabular-nums',
});

export interface EntrySelection {
  classroomId: string;
  label: string;
  status: StatusKey;
  title: string;
}
