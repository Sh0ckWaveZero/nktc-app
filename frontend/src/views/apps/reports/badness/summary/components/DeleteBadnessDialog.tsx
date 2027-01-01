import { Button, Dialog, DialogActions } from '@mui/material';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { DeleteOutline } from '@/@core/components/icon/lucide';

interface DeleteBadnessDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteBadnessDialog = ({ open, onClose, onConfirm }: DeleteBadnessDialogProps) => (
  <Dialog fullWidth maxWidth='xs' open={open} onClose={onClose} aria-labelledby='alert-dialog-title-badness'>
    <AppDialogTitle
      id='alert-dialog-title-badness'
      title='ยืนยันการลบบันทึกความประพฤติ'
      description='คุณต้องการลบข้อมูลการบันทึกความประพฤตินี้ ใช่หรือไม่?'
      descriptionId='alert-delete-badness'
      onClose={onClose}
      closeId='delete-badness-record-close-button'
    />
    <DialogActions>
      <Button variant='outlined' color='inherit' id='delete-badness-record-cancel-button' onClick={onClose}>
        ยกเลิก
      </Button>
      <Button
        startIcon={<DeleteOutline />}
        id='delete-badness-record-confirm-button'
        variant='contained'
        color='error'
        onClick={onConfirm}
      >
        ลบบันทึก
      </Button>
    </DialogActions>
  </Dialog>
);

export default DeleteBadnessDialog;
