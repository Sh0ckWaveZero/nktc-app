import type { ReactNode } from 'react';

import {
  AlertCircleOutline,
  CalendarRange,
  ArrowUp,
  ClipboardCheckOutline,
  CogOutline,
  HomeHeart,
  LockOutline,
  PaletteOutline,
  PencilLine,
  Plus,
  StarOutline,
  TrayArrowUp,
  Certificate,
  DeleteOutline,
  Fingerprint,
  FlagOutline,
  History,
  Login,
  Restore,
  ShieldCheckOutline,
} from '@/@core/components/icon/lucide';
import type { ThemeColor } from '@/@core/layouts/types';
import type { AuditLog } from '@/types/apps/userTypes';

interface ActivityKind {
  label: string;
  icon: ReactNode;
  color: ThemeColor;
}

const ACTIVITY_KINDS: Record<string, ActivityKind> = {
  Login: { label: 'เข้าสู่ระบบ', icon: <Login />, color: 'primary' },
  LoginFailed: { label: 'เข้าสู่ระบบไม่สำเร็จ', icon: <AlertCircleOutline />, color: 'error' },
  Logout: { label: 'ออกจากระบบ', icon: <Login />, color: 'secondary' },
  REGISTER: { label: 'สมัครบัญชีผู้ใช้', icon: <Plus />, color: 'success' },
  UPDATE_APPEARANCE: { label: 'เปลี่ยนการแสดงผล', icon: <PaletteOutline />, color: 'info' },
  ENABLE_MFA: { label: 'เปิดใช้ MFA', icon: <ShieldCheckOutline />, color: 'success' },
  DISABLE_MFA: { label: 'ปิดใช้ MFA', icon: <ShieldCheckOutline />, color: 'warning' },
  GENERATE_BACKUP_CODES: { label: 'สร้างรหัสสำรองใหม่', icon: <ShieldCheckOutline />, color: 'warning' },
  ADD_PASSKEY: { label: 'เพิ่ม Passkey', icon: <Fingerprint />, color: 'success' },
  UPDATE_PASSKEY: { label: 'แก้ไข Passkey', icon: <Fingerprint />, color: 'info' },
  DELETE_PASSKEY: { label: 'ลบ Passkey', icon: <Fingerprint />, color: 'error' },
  CheckIn: { label: 'เช็คชื่อหน้าเสาธง', icon: <FlagOutline />, color: 'success' },
  UPDATE_CHECK_IN: { label: 'แก้ไขการเช็คชื่อหน้าเสาธง', icon: <PencilLine />, color: 'info' },
  DELETE_CHECK_IN: { label: 'ลบการเช็คชื่อหน้าเสาธง', icon: <DeleteOutline />, color: 'error' },
  ACTIVITY_CHECK_IN: { label: 'เช็คชื่อกิจกรรม', icon: <FlagOutline />, color: 'success' },
  UPDATE_ACTIVITY_CHECK_IN: { label: 'แก้ไขการเช็คชื่อกิจกรรม', icon: <PencilLine />, color: 'info' },
  DELETE_ACTIVITY_CHECK_IN: { label: 'ลบการเช็คชื่อกิจกรรม', icon: <DeleteOutline />, color: 'error' },
  UPDATE_TEACHER_CLASSROOMS: { label: 'แก้ไขห้องที่ปรึกษา', icon: <PencilLine />, color: 'info' },
  UPDATE_ACCOUNT: { label: 'แก้ไขข้อมูลส่วนตัว', icon: <PencilLine />, color: 'info' },
  CHANGE_PASSWORD: { label: 'เปลี่ยนรหัสผ่าน', icon: <LockOutline />, color: 'warning' },
  RESET_PASSWORD: { label: 'รีเซ็ตรหัสผ่านให้ผู้ใช้', icon: <LockOutline />, color: 'warning' },
  CREATE_GOODNESS: { label: 'บันทึกความดี', icon: <StarOutline />, color: 'success' },
  DELETE_GOODNESS: { label: 'ลบบันทึกความดี', icon: <DeleteOutline />, color: 'error' },
  CREATE_BADNESS: { label: 'บันทึกพฤติกรรมที่ไม่เหมาะสม', icon: <AlertCircleOutline />, color: 'warning' },
  DELETE_BADNESS: { label: 'ลบบันทึกพฤติกรรมที่ไม่เหมาะสม', icon: <DeleteOutline />, color: 'error' },
  CREATE_VISIT: { label: 'บันทึกการเยี่ยมบ้าน', icon: <HomeHeart />, color: 'success' },
  UPDATE_VISIT: { label: 'แก้ไขบันทึกการเยี่ยมบ้าน', icon: <PencilLine />, color: 'info' },
  CREATE_SDQ: { label: 'บันทึกแบบประเมิน SDQ', icon: <ClipboardCheckOutline />, color: 'success' },
  UPDATE_PERMISSIONS: { label: 'แก้ไขสิทธิ์การใช้งาน', icon: <LockOutline />, color: 'warning' },
  CREATE_CALENDAR_EVENT: { label: 'เพิ่มกิจกรรมในปฏิทิน', icon: <CalendarRange />, color: 'success' },
  IMPORT_CALENDAR_EVENTS: { label: 'นำเข้ากิจกรรมในปฏิทินจากไฟล์', icon: <CalendarRange />, color: 'success' },
  UPDATE_CALENDAR_EVENT: { label: 'แก้ไขกิจกรรมในปฏิทิน', icon: <CalendarRange />, color: 'info' },
  DELETE_CALENDAR_EVENT: { label: 'ลบกิจกรรมในปฏิทิน', icon: <CalendarRange />, color: 'error' },
  UPDATE_ACADEMIC_TERMS: { label: 'แก้ไขวันเปิดภาคเรียน', icon: <CalendarRange />, color: 'info' },
  CREATE_ACADEMIC_YEAR: { label: 'เพิ่มปีการศึกษา', icon: <CalendarRange />, color: 'success' },
  ACTIVATE_ACADEMIC_YEAR: { label: 'เปิดใช้ปีการศึกษา', icon: <CalendarRange />, color: 'warning' },
  RESET_TERM_CHECK_IN: { label: 'ล้างการเช็คชื่อทั้งภาคเรียน', icon: <DeleteOutline />, color: 'error' },
  RESET_TERM_ACTIVITY_CHECK_IN: { label: 'ล้างการเช็คชื่อกิจกรรมทั้งภาคเรียน', icon: <DeleteOutline />, color: 'error' },
  UPDATE_SETTINGS: { label: 'แก้ไขการตั้งค่าระบบ', icon: <CogOutline />, color: 'info' },
  UPDATE_BRANDING: { label: 'แก้ไขอัตลักษณ์ระบบ', icon: <PaletteOutline />, color: 'info' },
  PROMOTE_CLASSROOM: { label: 'เลื่อนชั้นนักเรียน', icon: <ArrowUp />, color: 'info' },
  GRADUATE_CLASSROOM: { label: 'บันทึกจบการศึกษา', icon: <Certificate />, color: 'success' },
  DELETE_ALL_CLASSROOM_STUDENTS: { label: 'ลบนักเรียนทั้งห้อง', icon: <DeleteOutline />, color: 'error' },
  RESET_ALL_GOODNESS_RECORDS: { label: 'รีเซ็ตคะแนนความดีทั้งหมด', icon: <Restore />, color: 'error' },
  RESET_ALL_BADNESS_RECORDS: { label: 'รีเซ็ตคะแนนความประพฤติทั้งหมด', icon: <Restore />, color: 'error' },
  RESET_ALL_TEACHER_LOGIN_DAYS: { label: 'รีเซ็ตวันเข้าใช้งานของครู', icon: <Restore />, color: 'warning' },
  ResetMFA: { label: 'รีเซ็ต MFA ให้ผู้ใช้', icon: <ShieldCheckOutline />, color: 'warning' },
  ResetPasskey: { label: 'รีเซ็ต Passkey ให้ผู้ใช้', icon: <Fingerprint />, color: 'warning' },
};

// The part of each server detail that adds to the label
const DETAIL_PATTERNS: [RegExp, (value: string) => string][] = [
  [/\((\d+) records\)/, (count) => `${Number(count).toLocaleString('th-TH')} รายการ`],
  [/for (\d+) teachers/, (count) => `ครู ${Number(count).toLocaleString('th-TH')} คน`],
  [/^(?:เลื่อนชั้นนักเรียน|ลบนักเรียนทั้งหมด|จบการศึกษานักเรียน) (.+)$/, (rest) => rest],
  [/for user (\S+)$/, (username) => `ผู้ใช้ ${username}`],
];

const getDetail = ({ action, detail }: Pick<AuditLog, 'action' | 'detail'>): string => {
  // "User x logged in" only repeats the label
  if (!detail || action === 'Login') return '';

  for (const [pattern, format] of DETAIL_PATTERNS) {
    const match = pattern.exec(detail);
    if (match) return format(match[1]);
  }

  return detail;
};

const VERBS: Record<string, ActivityKind> = {
  CREATE: { label: 'เพิ่ม', icon: <Plus />, color: 'success' },
  UPDATE: { label: 'แก้ไขข้อมูล', icon: <PencilLine />, color: 'info' },
  DELETE: { label: 'ลบ', icon: <DeleteOutline />, color: 'error' },
  IMPORT: { label: 'นำเข้าข้อมูล', icon: <TrayArrowUp />, color: 'info' },
};

const SUBJECTS: Record<string, string> = {
  STUDENT: 'นักเรียน',
  TEACHER: 'ครู',
  CLASSROOM: 'ห้องเรียน',
  DEPARTMENT: 'แผนกวิชา',
  PROGRAM: 'สาขาวิชา',
  ACCOUNT: 'บัญชีผู้ใช้',
};

/** Reads names such as UPDATE_STUDENT or IMPORT_STUDENTS, which follow one pattern. */
const getRegularKind = (action: string): ActivityKind | undefined => {
  const match = /^(CREATE|UPDATE|DELETE|IMPORT)_([A-Z]+?)S?$/.exec(action);
  const subject = match && SUBJECTS[match[2]];
  if (!match || !subject) return undefined;

  const verb = VERBS[match[1]];
  return { ...verb, label: `${verb.label}${subject}` };
};

const getKind = (action: string | null): ActivityKind =>
  ACTIVITY_KINDS[action ?? ''] ??
  getRegularKind(action ?? '') ?? { label: action || 'ไม่ระบุ', icon: <History />, color: 'secondary' };

export const describeActivity = (log: Pick<AuditLog, 'action' | 'detail'>): ActivityKind & { detail: string } => ({
  ...getKind(log.action),
  detail: getDetail(log),
});
