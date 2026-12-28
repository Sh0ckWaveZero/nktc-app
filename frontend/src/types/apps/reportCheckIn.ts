export type CheckInLevel = {
  id: string;
  levelName: string;
  levelFullName: string;
};

export type CheckInDepartment = {
  id: string;
  departmentId: string;
  name: string;
};

export type CheckInAccount = {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
};

export type CheckInBy = {
  id: string;
  username: string;
  account: CheckInAccount;
};

export type CheckInNoteEntry = {
  date: string | null;
  note: string | null;
};

export type CheckInClassroom = {
  studentCount?: number;
  id: string;
  name: string;
  level: CheckInLevel;
  department: CheckInDepartment;
  present: number;
  presentPercent: number;
  absent: number;
  absentPercent: number;
  late: number;
  latePercent: number;
  leave: number;
  leavePercent: number;
  internship: number;
  internshipPercent: number;
  total: number;
  checkInDate: string | null;
  note?: string | null;
  activityType?: string | null;
  noteEntries?: CheckInNoteEntry[];
  checkInBy?: CheckInBy;
};

export type ReportCheckIn = {
  previous?: { date: string } & Pick<CheckInClassroom, 'present' | 'absent' | 'leave' | 'late' | 'internship'>;
  students: number;
  checkIn: CheckInClassroom[] | undefined;
};
