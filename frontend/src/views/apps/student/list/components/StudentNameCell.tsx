import StudentProfileLink from '@/components/StudentProfileLink';
import { memo } from 'react';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import RenderAvatar from '@/@core/components/avatar';
import type { StudentListRow } from '@/views/apps/student/list/types';

const StudentNameCell = memo(({ row }: { row: StudentListRow }) => {
  const isGrad = row.isGraduation === true || row.studentStatus === 'graduated' || row.studentStatus === 'จบการศึกษา';
  const isDropped = row.studentStatus === 'ออกก่อนกำหนด';

  return (
    <StudentProfileLink studentKey={row.id}>
      <Stack direction='row' sx={{ alignItems: 'center', gap: 1.75 }}>
        <RenderAvatar row={row.user?.account} />
        <Stack sx={{ minWidth: 0 }}>
          <Typography data-student-name noWrap variant='body2' sx={{ fontWeight: 500, color: 'text.primary' }}>
            {`${row.user?.account?.title ?? ''}${row.user?.account?.firstName ?? ''} ${row.user?.account?.lastName ?? ''}`.trim()}
          </Typography>
          <Stack direction='row' sx={{ alignItems: 'center', gap: 0.75, mt: 0.25 }}>
            <Typography noWrap variant='caption'>
              {row.user?.username}
            </Typography>
            {(isGrad || isDropped) && (
              <Chip
                label={isGrad ? 'จบการศึกษา' : 'ออกก่อนกำหนด'}
                size='small'
                color={isGrad ? 'warning' : 'error'}
                variant='outlined'
              />
            )}
          </Stack>
        </Stack>
      </Stack>
    </StudentProfileLink>
  );
});

export default StudentNameCell;
