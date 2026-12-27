'use client';

import { DetailFields, DetailSection } from '@/@core/components/detail-page';
import type { DetailField } from '@/@core/components/detail-page';
import { School } from '@/@core/components/icon/lucide';
import type { ClassroomTeacher, StudentData } from '@/types/apps/studentTypes';
import { formatAdvisorNames, formatValue, getClassroomLabel } from '../utils/studentViewFormat';

interface StudentEducationSectionProps {
  student: StudentData;
  advisors: ClassroomTeacher[];
}

/** ส่วนข้อมูลการศึกษาของนักเรียน ระดับชั้น ห้องเรียน สาขาวิชา แผนก และครูที่ปรึกษา */
const StudentEducationSection = ({ student, advisors }: StudentEducationSectionProps) => {
  const fields: DetailField[] = [
    { label: 'ระดับชั้น', value: formatValue(student.level?.levelFullName) },
    { label: 'ห้องเรียน', value: formatValue(getClassroomLabel(student)) },
    { label: 'สาขาวิชา', value: formatValue(student.program?.name) },
    { label: 'แผนก', value: formatValue(student.department?.name) },
    { label: 'ครูที่ปรึกษา', value: formatAdvisorNames(advisors), fullWidth: true },
  ];

  return (
    <DetailSection
      id='student-education-section'
      icon={<School />}
      title='ข้อมูลการศึกษา'
      description='ระดับชั้น สาขาวิชา และครูที่ปรึกษา'
    >
      <DetailFields items={fields} />
    </DetailSection>
  );
};

export default StudentEducationSection;
