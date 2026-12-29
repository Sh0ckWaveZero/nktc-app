import { ROLE_PERMISSION_LABELS } from '@/configs/permissions';
import type { AuditLog } from '@/types/apps/userTypes';
import { getStudentStatusInfo } from '@/views/apps/student/view/utils/studentViewFormat';

export interface LogChange {
  field: string;
  label: string;
  /** The server keeps no values of private fields such as the ID card number. */
  isPrivate: boolean;
  previous: string;
  next: string;
}

const FIELD_LABELS: Record<string, string> = {
  ...ROLE_PERMISSION_LABELS,
  studentId: 'รหัสนักเรียน',
  title: 'คำนำหน้า',
  firstName: 'ชื่อ',
  lastName: 'นามสกุล',
  idCard: 'เลขประจำตัวประชาชน',
  birthDate: 'วันเกิด',
  phone: 'เบอร์โทรศัพท์',
  addressLine1: 'ที่อยู่',
  avatar: 'รูปโปรไฟล์',
  classroom: 'ห้องเรียน',
  classrooms: 'ห้องที่ปรึกษา',
  department: 'แผนกวิชา',
  jobTitle: 'ตำแหน่ง',
  academicStanding: 'วิทยฐานะ',
  status: 'สถานะ',
  classroomId: 'รหัสห้องเรียน',
  departmentId: 'รหัสแผนกวิชา',
  programId: 'รหัสสาขาวิชา',
  name: 'ชื่อ',
  description: 'รายละเอียด',
  level: 'ระดับชั้น',
  program: 'สาขาวิชา',
  visitDate: 'วันที่เยี่ยมบ้าน',
  visitNo: 'ครั้งที่',
  academicYear: 'ปีการศึกษา',
  visitDetail: 'รายละเอียดการเยี่ยมบ้าน',
  visitMap: 'แผนที่บ้าน',
  images: 'รูปภาพ',
  collegeAcronym: 'ชื่อย่อวิทยาลัย',
  collegeName: 'ชื่อวิทยาลัย',
  collegeNameEn: 'ชื่อวิทยาลัยภาษาอังกฤษ',
  securityEmail: 'อีเมลด้านความปลอดภัย',
  primaryDataResidency: 'ที่จัดเก็บข้อมูลหลัก',
  primaryServerDetail: 'รายละเอียดเซิร์ฟเวอร์หลัก',
  drRegion: 'ที่สำรองข้อมูล',
  systemUptime: 'เวลาทำงานของระบบ',
  latestAuditCycle: 'รอบตรวจสอบล่าสุด',
  latestAuditMonth: 'เดือนที่ตรวจสอบล่าสุด',
  branding: 'อัตลักษณ์ระบบ',
};

const parseValues = (json: string | null): Record<string, string | null> => {
  try {
    const values: unknown = JSON.parse(json ?? '{}');
    return typeof values === 'object' && values !== null ? (values as Record<string, string | null>) : {};
  } catch {
    return {};
  }
};

type ChangedLog = Pick<AuditLog, 'fieldName' | 'oldValue' | 'newValue' | 'model'>;

export const getChanges = ({ fieldName, oldValue, newValue, model }: ChangedLog): LogChange[] => {
  if (!fieldName) return [];

  const previous = parseValues(oldValue);
  const next = parseValues(newValue);
  const show = (field: string, value?: string | null) => {
    if (!value) return 'ไม่ได้ระบุ';
    return field === 'status' && model === 'Student' ? getStudentStatusInfo(value).label : value;
  };

  return fieldName.split(',').map((field) => ({
    field,
    label: FIELD_LABELS[field] ?? field,
    isPrivate: !(field in next),
    previous: show(field, previous[field]),
    next: show(field, next[field]),
  }));
};
