import { Box, Button } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface SaveCheckInButtonProps {
  disabled: boolean;
  loading: boolean;
  isMobile: boolean;
  size: 'small' | 'medium';
  width: string;
  height: string;
  onClick: () => void;
}

const SaveCheckInButton = ({ disabled, loading, isMobile, size, width, height, onClick }: SaveCheckInButtonProps) => (
  <Button
    id='checkin-save-button'
    variant='contained'
    onClick={onClick}
    disabled={disabled}
    size={size}
    sx={(theme) => ({
      '&:hover': {
        backgroundColor: 'primary.dark',
      },
      '&:disabled': {
        backgroundColor: 'action.disabledBackground',
        color: 'text.disabled',
        boxShadow: 'none',
      },
      flex: `0 0 ${width}`,
      width,
      minWidth: width,
      maxWidth: width,
      height,
      minHeight: height,
      px: 3,
      fontSize: isMobile ? '1rem' : '0.9rem',
      fontWeight: 600,
      lineHeight: isMobile ? '20px' : '18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SHAPE_TOKENS.control,
      textTransform: 'none',
      whiteSpace: 'nowrap',
      color: theme.palette.getContrastText(theme.palette.primary.main),
      backgroundColor: 'primary.main',
    })}
  >
    {loading ? (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            width: 16,
            height: 16,
            border: '2px solid transparent',
            borderTop: '2px solid currentColor',
            borderRadius: SHAPE_TOKENS.circle,
            animation: 'spin 1s linear infinite',
            '@keyframes spin': {
              '0%': { transform: 'rotate(0deg)' },
              '100%': { transform: 'rotate(360deg)' },
            },
            '@media (prefers-reduced-motion: reduce)': {
              animationDuration: '2s',
            },
          }}
        />
        กำลังบันทึก...
      </Box>
    ) : (
      'บันทึกการเช็คชื่อ'
    )}
  </Button>
);

export default SaveCheckInButton;
