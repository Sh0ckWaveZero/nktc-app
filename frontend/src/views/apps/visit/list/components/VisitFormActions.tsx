import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import DialogActions from '@mui/material/DialogActions';
import Stack from '@mui/material/Stack';
import Close from 'mdi-material-ui/Close';
import ContentSaveEditOutline from 'mdi-material-ui/ContentSaveEditOutline';
import ContentSaveOutline from 'mdi-material-ui/ContentSaveOutline';

interface VisitFormActionsProps {
  isEditing: boolean;
  isSaving: boolean;
  isSaveDisabled: boolean;
  onClose: () => void;
  onSave: () => void;
}

const VisitFormActions = ({ isEditing, isSaving, isSaveDisabled, onClose, onSave }: VisitFormActionsProps) => (
  <DialogActions
    id='visit-record-dialog-actions'
    sx={{
      px: { xs: 2.5, sm: 3.5 },
      pt: 2,
      pb: 3,
    }}
  >
    <Stack direction='row' spacing={1.5} sx={{ justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
      <Button
        id='visit-record-cancel-button'
        variant='text'
        color='inherit'
        startIcon={<Close fontSize='small' />}
        onClick={onClose}
        disabled={isSaving}
        sx={{ px: 3, py: 1.2, color: 'text.secondary' }}
      >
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
        sx={{ px: 3, py: 1.2 }}
      >
        {isSaving ? 'กำลังบันทึก...' : isEditing ? 'บันทึกการแก้ไข' : 'บันทึกเยี่ยมบ้าน'}
      </Button>
    </Stack>
  </DialogActions>
);

export default VisitFormActions;
