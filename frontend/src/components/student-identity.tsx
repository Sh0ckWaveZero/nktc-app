import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import RenderAvatar from '@/@core/components/avatar';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import StudentProfileLink from '@/components/StudentProfileLink';
import { withoutNameTitle } from '@/utils/student-name';

interface StudentIdentityProps {
  fullName: string;
  studentId?: string | null;
  studentKey?: string | null;
  avatar?: object | null;
  newTab?: boolean;
  status?: ReactNode;
  mobileClassroom?: string;
}

/** แสดงตัวตนนักเรียนในตารางและรายการ ใช้ studentKey เฉพาะสำหรับลิงก์โปรไฟล์ */
const StudentIdentity = ({
  fullName,
  studentId,
  studentKey,
  avatar,
  newTab,
  status,
  mobileClassroom,
}: StudentIdentityProps) => {
  const [firstName, lastName] = withoutNameTitle(fullName || '').split(/\s+/);
  const code = studentId?.trim().replace(/^@+/, '');
  return (
    <StudentProfileLink studentKey={studentKey} newTab={newTab}>
      <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
        <RenderAvatar row={{ id: studentKey || code, firstName, lastName, ...avatar }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            data-student-name
            noWrap
            title={fullName}
            sx={{ fontSize: TYPE_SCALE.body.size, fontWeight: FONT_WEIGHTS.medium, color: 'text.primary' }}
          >
            {fullName || '-'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {code && code !== '-' && (
              <Typography noWrap sx={{ fontSize: TYPE_SCALE.label.size, color: 'text.secondary' }}>
                @{code}
              </Typography>
            )}
            {status}
          </Box>
          {mobileClassroom && (
            <Typography variant='caption' sx={{ display: { xs: 'block', md: 'none' }, color: 'text.secondary' }}>
              {mobileClassroom}
            </Typography>
          )}
        </Box>
      </Box>
    </StudentProfileLink>
  );
};

export default StudentIdentity;
