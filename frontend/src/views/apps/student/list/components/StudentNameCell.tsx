import StudentIdentity from '@/components/student-identity';
import { memo } from 'react';

import type { StudentListRow } from '@/views/apps/student/list/types';

const StudentNameCell = memo(({ row }: { row: StudentListRow }) => (
  <StudentIdentity
    studentKey={row.id}
    fullName={`${row.user?.account?.title ?? ''}${row.user?.account?.firstName ?? ''} ${row.user?.account?.lastName ?? ''}`.trim()}
    studentId={row.user?.username}
    avatar={row.user?.account}
  />
));

export default StudentNameCell;
