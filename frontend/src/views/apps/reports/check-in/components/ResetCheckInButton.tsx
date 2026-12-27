import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined';
import { Button } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface ResetCheckInButtonProps {
  isResetting: boolean;
  isMobile: boolean;
  size: 'small' | 'medium';
  width: string;
  height: string;
  onClick: () => void;
}

const ResetCheckInButton = ({ isResetting, isMobile, size, width, height, onClick }: ResetCheckInButtonProps) => (
  <Button
    id='checkin-reset-button'
    variant='contained'
    color='warning'
    startIcon={<RestartAltOutlined />}
    onClick={onClick}
    disabled={isResetting}
    size={size}
    sx={(theme) => ({
      flex: `0 0 ${width}`,
      width,
      minWidth: width,
      maxWidth: width,
      height,
      minHeight: height,
      px: 3,
      fontSize: isMobile ? '1rem' : '0.9rem',
      fontWeight: 700,
      borderRadius: SHAPE_TOKENS.control,
      textTransform: 'none',
      whiteSpace: 'nowrap',
      color: theme.palette.getContrastText(theme.palette.warning.main),
      backgroundColor: 'warning.main',
      boxShadow: 'none',
      transition: 'background-color 150ms cubic-bezier(0.16, 1, 0.3, 1), transform 100ms cubic-bezier(0.16, 1, 0.3, 1)',
      '@media (hover: hover) and (pointer: fine)': {
        '&:hover': {
          backgroundColor: 'warning.dark',
          boxShadow: 'none',
          transform: 'translateY(-1px)',
        },
      },
      '&:active': {
        transform: 'translateY(1px)',
      },
      '&.Mui-disabled': {
        color: 'text.disabled',
        backgroundColor: 'action.disabledBackground',
      },
      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
        transform: 'none',
      },
    })}
  >
    {isResetting ? 'กำลัง Reset...' : 'Reset การเช็คชื่อ'}
  </Button>
);

export default ResetCheckInButton;
