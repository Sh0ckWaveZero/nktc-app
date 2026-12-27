interface PersonName {
  title?: string | null;
  firstName: string;
  lastName: string;
}

export interface DailyReportClassroom {
  id: string;
  name: string;
}

export interface DailyReportRow {
  id: string;
  student: { id: string; studentId: string; status?: string };
  account: PersonName;
  teacher: { account: PersonName };
  checkInStatus: string;
}

export interface DailyCheckInRecord {
  id: string;
  note?: string | null;
  present?: string[];
  absent?: string[];
  late?: string[];
  leave?: string[];
  internship?: string[];
}

/** A row together with the record it was opened from, so a save always targets that record. */
export interface EditableDailyReportRow extends DailyReportRow {
  classroomName: DailyReportClassroom;
  reportCheckInData: DailyCheckInRecord | null;
}

export interface DailyReportParams {
  teacherId: string;
  classroomId: string;
  startDate: string;
}
