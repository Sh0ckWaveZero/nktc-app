import { Box } from '@mui/material';
import { Button, Dialog, DialogActions } from '@mui/material';

import type { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { DeleteOutline } from '@/@core/components/icon/lucide';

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
    <Dialog fullWidth maxWidth='xs' onClose={ignoreBackdropClose(onClose)} aria-labelledby='dialog-delete-teacher-title' open={open}>
      <AppDialogTitle
        id='dialog-delete-teacher-title'
        title='ยืนยันการลบข้อมูลครู / บุคลากร'
        description={
          <>
            {'คุณต้องการลบข้อมูลของ '}
            <Box component='strong' sx={{ color: 'text.primary' }}>
              {fullName}
            </Box>
            {' ใช่หรือไม่?'}
          </>
        }
        onClose={onClose}
        closeId='delete-teacher-close-button'
      />
      <DialogActions>
        <Button variant='outlined' color='inherit' id='delete-teacher-cancel-button' onClick={onClose}>
          ยกเลิก
        </Button>
        <Button
          startIcon={<DeleteOutline />}
          id='delete-teacher-confirm-button'
          variant='contained'
          color='error'
          onClick={onSubmitted}
        >
          ลบข้อมูล
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogDeleteTeacher;
