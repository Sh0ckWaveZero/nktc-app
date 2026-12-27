import CasinoOutlined from '@mui/icons-material/CasinoOutlined';
import { Button } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface RandomStudentButtonProps {
  hasRandomStudent: boolean;
  disabled: boolean;
  onClick: () => void;
}

const RandomStudentButton = ({ hasRandomStudent, disabled, onClick }: RandomStudentButtonProps) => (
  <Button
    id='checkin-random-student-btn'
    type='button'
    variant='contained'
    fullWidth
    startIcon={<CasinoOutlined />}
    disabled={disabled}
    onClick={onClick}
    sx={(theme) => ({
      minHeight: 48,
      mb: 2,
      borderRadius: SHAPE_TOKENS.control,
      fontWeight: 700,
      color: theme.palette.getContrastText(theme.palette.primary.main),
      backgroundColor: 'primary.main',
      boxShadow: 'none',
      whiteSpace: 'nowrap',
      transition: 'background-color 150ms cubic-bezier(0.16, 1, 0.3, 1), transform 100ms cubic-bezier(0.16, 1, 0.3, 1)',
      '@media (hover: hover) and (pointer: fine)': {
        '&:hover': {
          backgroundColor: 'primary.dark',
          boxShadow: 'none',
          transform: 'translateY(-1px)',
        },
      },
      '&:active': {
        transform: 'translateY(1px)',
      },
      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
        transform: 'none',
      },
    })}
  >
    {hasRandomStudent ? 'สุ่มนักเรียนใหม่' : 'สุ่มนักเรียนเพื่อเช็คชื่อ'}
  </Button>
);

export default RandomStudentButton;
