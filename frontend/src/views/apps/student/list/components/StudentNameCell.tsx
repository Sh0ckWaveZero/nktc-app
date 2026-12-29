import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import StudentIdentity from '@/components/student-identity';
import { memo } from 'react';

import type { StudentListRow } from '@/views/apps/student/list/types';

const StudentNameCell = memo(({ row }: { row: StudentListRow }) => {
  const isGrad = row.isGraduation === true || row.studentStatus === 'graduated' || row.studentStatus === 'จบการศึกษา';
  const isDropped = row.studentStatus === 'ออกก่อนกำหนด';

  return (
    <StudentIdentity
      studentKey={row.id}
      fullName={`${row.user?.account?.title ?? ''}${row.user?.account?.firstName ?? ''} ${row.user?.account?.lastName ?? ''}`.trim()}
      studentId={row.user?.username}
      avatar={row.user?.account}
      status={
        (isGrad || isDropped) && (
          <StatusBadge label={isGrad ? 'จบการศึกษา' : 'ออกก่อนกำหนด'} tone={isGrad ? 'warning' : 'error'} />
        )
      }
    />
  );
});

export default StudentNameCell;
