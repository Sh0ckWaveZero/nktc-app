import type { StudentData } from '@/types/apps/studentTypes';

type EducationFields = Pick<StudentData, 'isGraduation' | 'studentStatus'>;

/** ใช้สถานะการจบการศึกษาจากทั้งข้อมูลเดิมและข้อมูลที่บันทึกเป็นภาษาไทย */
export const isGraduated = ({ isGraduation, studentStatus }: EducationFields): boolean =>
  isGraduation === true || studentStatus === 'graduated' || studentStatus === 'จบการศึกษา';

/** ป้ายสถานะการศึกษาสำหรับหน้ารายชื่อและโปรไฟล์นักเรียน */
export const getEducationStatus = (student: EducationFields) => {
  if (isGraduated(student)) return { label: 'จบการศึกษา', tone: 'warning' } as const;
  if (student.studentStatus === 'ออกก่อนกำหนด') return { label: 'ออกก่อนกำหนด', tone: 'error' } as const;
  return { label: 'กำลังศึกษา', tone: 'success' } as const;
};
