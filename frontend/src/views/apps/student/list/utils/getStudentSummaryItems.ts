import type { ListSummaryItem } from '@/@core/components/list-page';
import type { StudentListRow } from '@/views/apps/student/list/types';

const isGraduated = (student: StudentListRow) =>
  student.isGraduation === true || student.studentStatus === 'graduated' || student.studentStatus === 'จบการศึกษา';
const isDropped = (student: StudentListRow) => student.studentStatus === 'ออกก่อนกำหนด';

export const getStudentSummaryItems = (students: StudentListRow[]): ListSummaryItem[] => {
  const droppedCount = students.filter(isDropped).length;
  const items: ListSummaryItem[] = [
    { label: 'กำลังศึกษา', value: students.filter((student) => !isGraduated(student) && !isDropped(student)).length },
    { label: 'จบการศึกษา', value: students.filter(isGraduated).length },
  ];
  if (droppedCount > 0) items.push({ label: 'ออกก่อนกำหนด', value: droppedCount });

  return items;
};
