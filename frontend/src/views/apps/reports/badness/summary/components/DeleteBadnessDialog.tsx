import { Button, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

import BadnessDialog from './BadnessDialog';

interface DeleteBadnessDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteBadnessDialog = ({ open, onClose, onConfirm }: DeleteBadnessDialogProps) => (
  <BadnessDialog id='delete-badness-record' open={open} labelledBy='alert-dialog-title-badness' onClose={onClose}>
    <DialogTitle id='alert-dialog-title-badness'>ยืนยันการลบบันทึกความประพฤติ</DialogTitle>
    <DialogContent>
      <DialogContentText
        id='alert-delete-badness'
        sx={{
          p: 5,
        }}
      >
        {`คุณต้องการลบข้อมูลการบันทึกความประพฤตินี้ ใช่หรือไม่?`}
      </DialogContentText>
    </DialogContent>
    <DialogActions className='dialog-badness-dense'>
      <Button id='delete-badness-record-cancel-button' color='secondary' onClick={onClose}>
        ยกเลิก
      </Button>
      <Button id='delete-badness-record-confirm-button' variant='contained' color='error' onClick={onConfirm}>
        ลบบันทึก
      </Button>
    </DialogActions>
  </BadnessDialog>
);

export default DeleteBadnessDialog;
