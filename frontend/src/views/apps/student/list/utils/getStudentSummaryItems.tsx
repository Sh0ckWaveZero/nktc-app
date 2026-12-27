import { AccountGroup } from '@/@core/components/icon/lucide';
import { AccountOff } from '@/@core/components/icon/lucide';
import { Certificate } from '@/@core/components/icon/lucide';
import { School } from '@/@core/components/icon/lucide';

import type { PageStat } from '@/@core/components/page-header';
import type { StudentListRow } from '@/views/apps/student/list/types';

const isGraduated = (student: StudentListRow) =>
  student.isGraduation === true || student.studentStatus === 'graduated' || student.studentStatus === 'จบการศึกษา';
const isDropped = (student: StudentListRow) => student.studentStatus === 'ออกก่อนกำหนด';

export const getStudentSummaryItems = (students: StudentListRow[]): PageStat[] => {
  const droppedCount = students.filter(isDropped).length;
  const items: PageStat[] = [
    { label: 'ทั้งหมด', value: students.length, icon: <AccountGroup />, color: 'primary' },
    {
      label: 'กำลังศึกษา',
      value: students.filter((student) => !isGraduated(student) && !isDropped(student)).length,
      icon: <School />,
      color: 'success',
    },
    {
      label: 'จบการศึกษา',
      value: students.filter(isGraduated).length,
      icon: <Certificate />,
      color: 'warning',
    },
  ];
  if (droppedCount > 0) {
    items.push({ label: 'ออกก่อนกำหนด', value: droppedCount, icon: <AccountOff />, color: 'error' });
  }

  return items;
};
