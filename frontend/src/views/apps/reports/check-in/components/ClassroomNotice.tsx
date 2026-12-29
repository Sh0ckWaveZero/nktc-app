import { Alert, Box } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface ClassroomNoticeProps {
  hasError: boolean;
}

/** Shown in place of the check-in form while there is no classroom to check in. */
const ClassroomNotice = ({ hasError }: ClassroomNoticeProps) => {
  const message = hasError ? 'ไม่สามารถโหลดข้อมูลห้องเรียนได้ กรุณาลองใหม่อีกครั้ง' : 'ไม่พบข้อมูลห้องเรียน';

  return (
    <Box sx={{ p: 4 }}>
      <Alert severity={hasError ? 'error' : 'info'} variant='outlined' sx={{ borderRadius: SHAPE_TOKENS.surface }}>
        {message}
      </Alert>
    </Box>
  );
};

export default ClassroomNotice;
