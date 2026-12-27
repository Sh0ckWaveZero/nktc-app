import { Button } from '@mui/material';
import { alpha } from '@mui/material/styles';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { SvgIconComponent } from '@/@core/components/icon/lucide';

export type CheckInStatus = 'present' | 'absent' | 'late' | 'leave' | 'internship';

export interface StatusOption {
  value: CheckInStatus;
  label: string;
  color: 'success' | 'error' | 'warning' | 'info' | 'secondary';
  icon: SvgIconComponent;
}

interface StudentStatusButtonProps {
  studentId: string;
  option: StatusOption;
  isSelected: boolean;
  isTransitioning: boolean;
  disabled: boolean;
  onChange: (studentId: string, status: string) => void;
}

const StudentStatusButton = ({
  studentId,
  option,
  isSelected,
  isTransitioning,
  disabled,
  onChange,
}: StudentStatusButtonProps) => {
  const StatusIcon = option.icon;

  return (
    <Button
      id={`checkin-student-${option.value}-btn-${studentId}`}
      variant={isSelected ? 'contained' : 'outlined'}
      color={option.color}
      disabled={disabled}
      aria-pressed={isSelected}
      startIcon={<StatusIcon fontSize='small' />}
      onClick={() => onChange(studentId, isSelected ? '' : option.value)}
      sx={{
        minWidth: 0,
        minHeight: 44,
        px: 1,
        borderRadius: SHAPE_TOKENS.control,
        gridColumn: option.value === 'internship' ? '1 / -1' : 'auto',
        backgroundColor: (theme) =>
          isSelected ? undefined : alpha(theme.palette[option.color].main, theme.palette.mode === 'dark' ? 0.16 : 0.08),
        borderColor: (theme) =>
          isSelected ? undefined : alpha(theme.palette[option.color].main, theme.palette.mode === 'dark' ? 0.64 : 0.4),
        fontSize: '0.8125rem',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        transform: isSelected && isTransitioning ? 'scale(1.025)' : 'scale(1)',
        '& .MuiButton-startIcon': {
          ml: 0,
          mr: 0.75,
        },
        transition: (theme) =>
          theme.transitions.create(['background-color', 'border-color', 'transform'], { duration: 160 }),
        '&:hover': {
          backgroundColor: (theme) =>
            isSelected
              ? undefined
              : alpha(theme.palette[option.color].main, theme.palette.mode === 'dark' ? 0.24 : 0.14),
          borderColor: `${option.color}.main`,
        },
        '&:active': { transform: 'scale(0.96)' },
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          '&:active': { transform: 'none' },
        },
      }}
    >
      {option.label}
    </Button>
  );
};

export default StudentStatusButton;
