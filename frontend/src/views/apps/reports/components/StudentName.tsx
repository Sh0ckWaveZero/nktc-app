import StudentIdentity from '@/components/student-identity';

import type { CheckInRow } from './CheckInStatusGrid';

interface StudentNameProps {
  row: CheckInRow;
  /** Leaving the page now would lose attendance that is not saved yet. */
  hasUnsavedWork: boolean;
}

/** True once a student who can still be changed has a status. */
export const hasUnsavedCheckIn = (rows: CheckInRow[], checkedIds: Record<string, ReadonlySet<string>>) =>
  rows.some(({ id, isLocked }) => !isLocked && Object.values(checkedIds).some((ids) => ids.has(id)));

const StudentName = ({ row, hasUnsavedWork }: StudentNameProps) => (
  <StudentIdentity
    studentKey={row.id}
    newTab={hasUnsavedWork}
    fullName={row.fullName}
    studentId={row.studentId}
    avatar={row.avatar}
  />
);

export default StudentName;
