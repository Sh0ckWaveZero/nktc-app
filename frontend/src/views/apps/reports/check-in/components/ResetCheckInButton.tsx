import Button from '@mui/material/Button';

import { RestartAltOutlined } from '@/@core/components/icon/lucide';

interface ResetCheckInButtonProps {
  isResetting: boolean;
  onClick: () => void;
}

const ResetCheckInButton = ({ isResetting, onClick }: ResetCheckInButtonProps) => (
  <Button
    id='checkin-reset-button'
    variant='contained'
    color='warning'
    size='small'
    startIcon={<RestartAltOutlined />}
    disabled={isResetting}
    onClick={onClick}
    sx={{ minHeight: { xs: 44, sm: 36 }, width: { xs: '100%', sm: 'auto' } }}
  >
    {isResetting ? 'กำลัง Reset...' : 'Reset การเช็คชื่อ'}
  </Button>
);

export default ResetCheckInButton;
