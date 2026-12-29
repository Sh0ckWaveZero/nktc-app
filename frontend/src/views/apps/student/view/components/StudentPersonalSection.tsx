'use client';

import { DetailFields, DetailSection } from '@/@core/components/detail-page';
import type { DetailField } from '@/@core/components/detail-page';
import { IdCard } from '@/@core/components/icon/lucide';
import type { StudentData } from '@/types/apps/studentTypes';
import { formatBirthDateThai, formatStudentAddress, formatValue } from '../utils/studentViewFormat';

interface StudentPersonalSectionProps {
  student: StudentData;
}

/** ส่วนข้อมูลส่วนตัวของนักเรียน วันเกิด ช่องทางติดต่อ และที่อยู่ */
const StudentPersonalSection = ({ student }: StudentPersonalSectionProps) => {
  const account = student.user.account;
  const fields: DetailField[] = [
    { label: 'วันเกิด', value: formatBirthDateThai(account.birthDate) },
    { label: 'เลขบัตรประชาชน', value: formatValue(account.idCard) },
    { label: 'เบอร์โทรศัพท์', value: formatValue(account.phone) },
    { label: 'อีเมล', value: formatValue(student.user.email) },
    { label: 'ชื่อผู้ใช้งาน', value: formatValue(student.user.username) },
    { label: 'ที่อยู่', value: formatStudentAddress(account), fullWidth: true },
  ];

  return (
    <DetailSection id='student-personal-section' icon={<IdCard />} title='ข้อมูลส่วนตัว'>
      <DetailFields items={fields} />
    </DetailSection>
  );
};

export default StudentPersonalSection;
