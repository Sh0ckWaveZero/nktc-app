import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

interface DeleteCheckInDialogProps {
  title: string;
  description: string;
  /** Prefix of the button ids, e.g. `delete-activity-check-in`. */
  idPrefix: string;
  onCancel: () => void;
  onConfirm: () => void;
}

const DeleteCheckInDialog = ({ title, description, idPrefix, onCancel, onConfirm }: DeleteCheckInDialogProps) => (
  <Dialog
    open
    aria-labelledby='alert-dialog-title'
    aria-describedby='alert-dialog-description'
    onClose={(_, reason) => {
      if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') onCancel();
    }}
  >
    <DialogTitle id='alert-dialog-title'>{title}</DialogTitle>
    <DialogContent>
      <DialogContentText id='alert-dialog-description'>{description}</DialogContentText>
    </DialogContent>
    <DialogActions className='dialog-actions-dense'>
      <Button id={`${idPrefix}-cancel-button`} color='secondary' onClick={onCancel}>
        ยกเลิก
      </Button>
      <Button id={`${idPrefix}-confirm-button`} variant='outlined' color='error' onClick={onConfirm}>
        ลบการเช็คชื่อ
      </Button>
    </DialogActions>
  </Dialog>
);

export default DeleteCheckInDialog;
