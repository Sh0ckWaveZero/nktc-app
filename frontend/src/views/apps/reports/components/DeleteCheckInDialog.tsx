import { Button, Dialog, DialogActions } from '@mui/material';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { DeleteOutline } from '@/@core/components/icon/lucide';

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
    fullWidth
    maxWidth='xs'
    aria-labelledby='alert-dialog-title'
    aria-describedby='alert-dialog-description'
    onClose={(_, reason) => {
      if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') onCancel();
    }}
  >
    <AppDialogTitle
      id='alert-dialog-title'
      title={title}
      description={description}
      descriptionId='alert-dialog-description'
      onClose={onCancel}
      closeId={`${idPrefix}-close-button`}
    />
    <DialogActions>
      <Button variant='outlined' color='inherit' id={`${idPrefix}-cancel-button`} onClick={onCancel}>
        ยกเลิก
      </Button>
      <Button
        startIcon={<DeleteOutline />}
        id={`${idPrefix}-confirm-button`}
        variant='contained'
        color='error'
        onClick={onConfirm}
      >
        ลบการเช็คชื่อ
      </Button>
    </DialogActions>
  </Dialog>
);

export default DeleteCheckInDialog;
