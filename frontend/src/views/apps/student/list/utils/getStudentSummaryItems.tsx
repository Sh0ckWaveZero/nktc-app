import type { SummaryStat } from '@/@core/components/page-header/page-summary-bar';
import type { StudentListRow } from '@/views/apps/student/list/types';

const isGraduated = (student: StudentListRow) =>
  student.isGraduation === true || student.studentStatus === 'graduated' || student.studentStatus === 'จบการศึกษา';
const isDropped = (student: StudentListRow) => student.studentStatus === 'ออกก่อนกำหนด';

export const getStudentSummaryItems = (students: StudentListRow[]): SummaryStat[] => {
  const droppedCount = students.filter(isDropped).length;
  const items: SummaryStat[] = [
    { label: 'ทั้งหมด', value: students.length },
    {
      label: 'กำลังศึกษา',
      value: students.filter((student) => !isGraduated(student) && !isDropped(student)).length,
      dotColor: 'success.main',
    },
    {
      label: 'จบการศึกษา',
      value: students.filter(isGraduated).length,
      dotColor: 'warning.main',
    },
  ];
  if (droppedCount > 0) {
    items.push({ label: 'ออกก่อนกำหนด', value: droppedCount, dotColor: 'error.main' });
  }

  return items;
};
