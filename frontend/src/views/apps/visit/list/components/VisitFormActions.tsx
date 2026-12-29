import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import DialogActions from '@mui/material/DialogActions';
import { ContentSaveEditOutline, ContentSaveOutline } from '@/@core/components/icon/lucide';

interface VisitFormActionsProps {
  isEditing: boolean;
  isSaving: boolean;
  isSaveDisabled: boolean;
  onClose: () => void;
  onSave: () => void;
}

const VisitFormActions = ({ isEditing, isSaving, isSaveDisabled, onClose, onSave }: VisitFormActionsProps) => (
  <DialogActions id='visit-record-dialog-actions'>
    <Button id='visit-record-cancel-button' variant='outlined' color='inherit' onClick={onClose} disabled={isSaving}>
      ยกเลิก
    </Button>
    <Button
      id='visit-record-save-button'
      variant='contained'
      startIcon={
        isSaving ? (
          <CircularProgress size={16} color='inherit' />
        ) : isEditing ? (
          <ContentSaveEditOutline fontSize='small' />
        ) : (
          <ContentSaveOutline fontSize='small' />
        )
      }
      onClick={onSave}
      disabled={isSaveDisabled}
    >
      {isSaving ? 'กำลังบันทึก...' : isEditing ? 'บันทึกการแก้ไข' : 'บันทึกเยี่ยมบ้าน'}
    </Button>
  </DialogActions>
);

export default VisitFormActions;
