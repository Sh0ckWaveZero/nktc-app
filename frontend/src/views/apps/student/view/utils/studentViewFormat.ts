import { formatDateThai } from '@/utils/datetime';
import type { PageChipColor } from '@/@core/components/page-header';
import type { ClassroomTeacher, ClassroomTeacherAccount, StudentAccount, StudentData } from '@/types/apps/studentTypes';

export interface StudentStatusInfo {
  label: string;
  chipColor: PageChipColor;
}

const STATUS_INFO: Record<string, StudentStatusInfo> = {
  normal: { label: 'กำลังศึกษา', chipColor: 'success' },
  active: { label: 'กำลังศึกษา', chipColor: 'success' },
  inactive: { label: 'ไม่ได้ศึกษา', chipColor: 'error' },
  graduated: { label: 'สำเร็จการศึกษา', chipColor: 'info' },
};

/** รวมรายการที่ API อาจส่งมาเป็น array หรือ `{ data: [...] }` ให้เป็น array เสมอ */
export const toRecordList = <T>(response: unknown): T[] => {
  if (Array.isArray(response)) {
    return response as T[];
  }
  if (response && typeof response === 'object' && Array.isArray((response as { data?: unknown }).data)) {
    return (response as { data: unknown[] }).data as T[];
  }
  return [];
};

/** ค่าที่ว่างแสดงเป็นเครื่องหมายยัติภังค์ */
export const formatValue = (value: string | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : '-';
};

/** ป้ายชื่อพร้อมจำนวน เช่น บันทึกความดี (4) เมื่อมีรายการมากกว่า 0 */
export const countLabel = (label: string, count: number): string => (count > 0 ? `${label} (${count})` : label);

/** สถานะนักเรียนเป็นป้ายชื่อและสีของ chip ค่าที่ไม่รู้จักแสดงค่าดิบ */
export const getStudentStatusInfo = (status: string): StudentStatusInfo =>
  STATUS_INFO[status] ?? { label: status, chipColor: 'default' };

/** ชื่อเต็มของนักเรียน คำนำหน้าติดกับชื่อจริงเหมือนที่ระบบใช้ทั่วไป */
export const getStudentFullName = (student: StudentData): string => {
  const account = student.user.account;
  return `${account.title}${account.firstName} ${account.lastName}`;
};

/** ชื่อห้องเรียนย่อ เช่น ปวช.1/1 */
export const getClassroomLabel = (student: StudentData): string => {
  const level = student.classroom?.level?.levelName?.trim() ?? '';
  const room = student.classroom?.name?.trim() ?? '';
  return room.startsWith(level) ? room : `${level} ${room}`.trim();
};

/** วันเกิดรูปแบบไทย พ.ศ. ค่าที่ไม่ใช่วันที่แสดงเป็นยัติภังค์ */
export const formatBirthDateThai = (value: string | null | undefined): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return formatDateThai(date);
};

/** ที่อยู่บรรทัดเดียวจากบ้านเลขที่ ตำบล อำเภอ จังหวัด รหัสไปรษณีย์ */
export const formatStudentAddress = (account: StudentAccount): string => {
  const address = [account.addressLine1, account.subdistrict, account.district, account.province, account.postcode]
    .filter(Boolean)
    .join(' ');
  return formatValue(address);
};

/** ดึงบัญชีครูจากรูปแบบใหม่ (`user.account`) แล้ว fallback เป็นรูปแบบเดิม (`account`) */
const getAdvisorAccount = (
  advisor: ClassroomTeacher | { account?: ClassroomTeacherAccount | null },
): ClassroomTeacherAccount | null => {
  if ('user' in advisor && advisor.user?.account) {
    return advisor.user.account;
  }
  return ('account' in advisor ? advisor.account : null) ?? null;
};

/** รายชื่อครูที่ปรึกษาเป็น array ของชื่อเต็ม ข้ามรายการที่ไม่มีชื่อ */
export const getAdvisorNames = (
  advisors: ReadonlyArray<ClassroomTeacher | { account?: ClassroomTeacherAccount | null }>,
): string[] =>
  advisors
    .map((advisor) => {
      const account = getAdvisorAccount(advisor);
      if (!account?.firstName && !account?.lastName) return null;
      return `${account.title ?? ''}${account.firstName ?? ''} ${account.lastName ?? ''}`.trim();
    })
    .filter((name): name is string => name !== null);

/** รายชื่อครูที่ปรึกษาคั่นด้วยเครื่องหมายจุลภาค ข้ามรายการที่ไม่มีชื่อ ไม่มีเลยแสดงยัติภังค์ */
export const formatAdvisorNames = (
  advisors: ReadonlyArray<ClassroomTeacher | { account?: ClassroomTeacherAccount | null }>,
): string => {
  const names = getAdvisorNames(advisors);
  return names.length > 0 ? names.join(', ') : '-';
};

/** สร้างลิงก์ tel: จากเบอร์โทรที่มีตัวเลขอย่างน้อย 3 หลัก */
export const getPhoneHref = (phone: string | null | undefined): string | null => {
  if (!phone) return null;
  const cleaned = phone.trim().replaceAll(/[^\d+]/g, '');
  const digitCount = cleaned.replaceAll('+', '').length;
  return digitCount >= 3 ? `tel:${cleaned}` : null;
};

/** สร้างลิงก์ mailto: จากอีเมลที่มีรูปแบบพื้นฐานถูกต้อง */
export const getEmailHref = (email: string | null | undefined): string | null => {
  if (!email) return null;
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? `mailto:${trimmed}` : null;
};

/** รวมคะแนนจากรายการบันทึก ใช้แสดงสรุปบนหัวการ์ด */
export const sumScores = <T>(records: ReadonlyArray<T>, getScore: (record: T) => number | null | undefined): number =>
  records.reduce((total, record) => total + (getScore(record) ?? 0), 0);

/** ข้อความสรุปจำนวนรายการและคะแนนรวมสำหรับหัวส่วนบันทึก */
export const formatBehaviorSummary = (
  count: number,
  totalScore: number,
  sign: '+' | '-',
): string | undefined => {
  if (count <= 0) return undefined;
  const formattedCount = count.toLocaleString('th-TH');
  const formattedScore = totalScore > 0 ? `${sign}${totalScore.toLocaleString('th-TH')}` : '0';
  return `${formattedCount} รายการ คะแนนรวม ${formattedScore} คะแนน`;
};
