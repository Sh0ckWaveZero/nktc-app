import StudentProfileLink from '@/components/StudentProfileLink';
import { Box, Typography } from '@mui/material';

import RenderAvatar from '@/@core/components/avatar';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

import type { CheckInRow } from './CheckInStatusGrid';

const StudentName = ({ row }: { row: CheckInRow }) => (
  <StudentProfileLink studentKey={row.id} newTab>
    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
      <RenderAvatar row={row.avatar} />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          data-student-name
          sx={{ fontWeight: FONT_WEIGHTS.medium, fontSize: TYPE_SCALE.body.size, color: 'text.primary' }}
        >
          {row.fullName}
        </Typography>
        <Typography sx={{ fontSize: TYPE_SCALE.label.size, color: 'text.secondary' }}>@{row.studentId}</Typography>
      </Box>
    </Box>
  </StudentProfileLink>
);

export default StudentName;
