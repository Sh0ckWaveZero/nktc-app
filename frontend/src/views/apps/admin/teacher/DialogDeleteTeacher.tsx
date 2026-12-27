import { Box, Typography } from '@mui/material';
import { Button, Dialog, DialogActions, DialogContent } from '@mui/material';
import React from 'react';

import type { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';

type Props = {
  data: Teacher | null;
  onClose: () => void;
  onSubmitted: () => void;
  open: boolean;
};

const DialogDeleteTeacher = (props: Props) => {
  const { data, onClose, onSubmitted, open } = props;
  const account = data?.user?.account;
  const fullName = `${account?.title ?? ''}${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim();
  return (
    <Dialog fullWidth maxWidth='xs' onClose={onClose} aria-labelledby='dialog-delete-teacher-title' open={open}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', px: 6, pt: 6, pb: 2 }}>
        <Typography
          id='dialog-delete-teacher-title'
          variant='h6'
          sx={{
            fontWeight: 600,
            textAlign: 'center',
          }}
        >
          ยืนยันการลบข้อมูลครู / บุคลากร
        </Typography>
      </Box>
      <DialogContent sx={{ px: 6, pt: 2, pb: 4, textAlign: 'center' }}>
        <Typography
          variant='body2'
          sx={{
            color: 'text.secondary',
            lineHeight: 1.8,
          }}
        >
          {'คุณต้องการลบข้อมูลของ '}
          <Box component='strong' sx={{ color: 'text.primary' }}>
            {fullName}
          </Box>
          {' ใช่หรือไม่?'}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 6, gap: 2 }}>
        <Button id='delete-teacher-cancel-button' variant='outlined' color='inherit' onClick={onClose} fullWidth>
          ยกเลิก
        </Button>
        <Button id='delete-teacher-confirm-button' variant='contained' color='error' onClick={onSubmitted} fullWidth>
          ลบข้อมูล
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogDeleteTeacher;
