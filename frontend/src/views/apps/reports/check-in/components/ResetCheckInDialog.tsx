import { Button, Dialog, DialogActions } from '@mui/material';
import { RestartAltOutlined } from '@/@core/components/icon/lucide';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface ResetCheckInDialogProps {
  open: boolean;
  isResetting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ResetCheckInDialog = ({ open, isResetting, onClose, onConfirm }: ResetCheckInDialogProps) => (
  <Dialog
    open={open}
    onClose={(_, reason) => {
      if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') {
        onClose();
      }
    }}
    aria-labelledby='checkin-reset-dialog-title'
    aria-describedby='checkin-reset-dialog-description'
    maxWidth='xs'
    fullWidth
    slotProps={{
      root: {
        id: 'checkin-reset-dialog-root',
      },
      container: {
        id: 'checkin-reset-dialog-container',
      },
      paper: {
        id: 'checkin-reset-dialog',
      },
    }}
  >
    <AppDialogTitle
      id='checkin-reset-dialog-title'
      title='Reset ข้อมูลการเช็คชื่อ?'
      description='ระบบจะลบข้อมูลที่บันทึกของห้องและวันที่นี้ เพื่อให้สามารถทดลองเช็คชื่อและบันทึกใหม่ได้อีกครั้ง'
      descriptionId='checkin-reset-dialog-description'
      onClose={onClose}
      closeId='checkin-reset-close-button'
    />
    <DialogActions>
      <Button variant='outlined' color='inherit' id='checkin-reset-cancel-button' autoFocus onClick={onClose}>
        ยกเลิก
      </Button>
      <Button
        id='checkin-reset-confirm-button'
        onClick={onConfirm}
        variant='contained'
        color='warning'
        startIcon={<RestartAltOutlined />}
        disabled={isResetting}
      >
        ยืนยัน Reset
      </Button>
    </DialogActions>
  </Dialog>
);

export default ResetCheckInDialog;
