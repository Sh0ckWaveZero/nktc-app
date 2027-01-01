export type AcademicTerm = 1 | 2;
export type CalendarEventCategory = 'holiday' | 'activity' | 'exam' | 'meeting';

export interface AcademicCalendarSettings {
  academicYear: number;
  selectedTerm: AcademicTerm;
  term1Start: string;
  term2Start: string;
  term1Name: string;
  term2Name: string;
  startWeekOnMonday: boolean;
}

export interface CalendarEventInput {
  title: string;
  category: CalendarEventCategory;
  startDate: string;
  endDate: string;
  /** HH:mm ว่างคือกิจกรรมทั้งวัน */
  startTime?: string;
  endTime?: string;
  location?: string;
  participants?: string;
  description?: string;
}

export interface CalendarEvent extends Omit<
  CalendarEventInput,
  'startTime' | 'endTime' | 'location' | 'participants' | 'description'
> {
  id: string;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  participants?: string | null;
  description: string | null;
  /** วันหยุดราชการที่ระบบใส่ให้ แก้ไขหรือลบไม่ได้ */
  isPublicHoliday?: boolean;
}

export interface CalendarEventFilters {
  from?: string;
  to?: string;
  startsFrom?: string;
  limit?: number;
}

export interface CalendarImportRow {
  /** เลขแถวในไฟล์ */
  row: number;
  title: string;
  status: 'ready' | 'duplicate' | 'error';
  event: CalendarEventInput | null;
  errors: string[];
}
