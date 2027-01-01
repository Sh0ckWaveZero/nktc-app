import Button from '@mui/material/Button';

import { ContentSaveOutline } from '@/@core/components/icon/lucide';

interface SaveCheckInButtonProps {
  disabled: boolean;
  loading: boolean;
  onClick: () => void;
}

const SaveCheckInButton = ({ disabled, loading, onClick }: SaveCheckInButtonProps) => (
  <Button
    id='checkin-save-button'
    variant='contained'
    size='small'
    startIcon={<ContentSaveOutline />}
    loading={loading}
    loadingPosition='start'
    disabled={disabled}
    onClick={onClick}
    sx={{ minHeight: { xs: 44, md: 36 }, flexGrow: { xs: 1, sm: 0 }, whiteSpace: 'nowrap' }}
  >
    {loading ? 'กำลังบันทึก...' : 'บันทึกการเช็คชื่อ'}
  </Button>
);

export default SaveCheckInButton;
