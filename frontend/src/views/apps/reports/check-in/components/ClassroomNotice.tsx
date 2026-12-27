import { Alert, Box } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface ClassroomNoticeProps {
  isLoading: boolean;
  hasError: boolean;
}

/** Shown in place of the check-in form while there is no classroom to check in. */
const ClassroomNotice = ({ isLoading, hasError }: ClassroomNoticeProps) => {
  let message = 'ไม่พบข้อมูลห้องเรียน';
  if (isLoading) message = 'กำลังโหลดข้อมูลห้องเรียน...';
  else if (hasError) message = 'ไม่สามารถโหลดข้อมูลห้องเรียนได้ กรุณาลองใหม่อีกครั้ง';

  return (
    <Box sx={{ p: 4 }}>
      <Alert
        severity={hasError && !isLoading ? 'error' : 'info'}
        variant='outlined'
        sx={{ borderRadius: SHAPE_TOKENS.surface }}
      >
        {message}
      </Alert>
    </Box>
  );
};

export default ClassroomNotice;
