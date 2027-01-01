import type { ReactNode } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';

interface Props {
  title: string;
  room?: string;
  day: string;
  busy: boolean;
  disabled: boolean;
  confirmLabel?: string;
  /** ใช้เต็มจอบนมือถือสำหรับรายชื่อยาว */
  roster?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  children: ReactNode;
}
const AttendanceTaskDialog = ({
  title,
  room,
  day,
  busy,
  disabled,
  confirmLabel,
  roster = false,
  onClose,
  onConfirm,
  children,
}: Props) => {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const fullScreen = roster && mobile;
  return (
    <Dialog
      id='attendance-task-dialog'
      aria-labelledby='attendance-task-dialog-title'
      open={Boolean(title)}
      fullWidth
      maxWidth='sm'
      onClose={() => {
        if (!busy) onClose();
      }}
      fullScreen={fullScreen}
      slotProps={{
        paper: {
          sx: fullScreen
            ? undefined
            : {
                m: { xs: 3, sm: 6 },
                width: { xs: 'calc(100% - 24px)', sm: '100%' },
                borderRadius: SHAPE_TOKENS.surface,
              },
        },
      }}
    >
      <DialogTitle id='attendance-task-dialog-title' sx={{ px: 4, pt: 4, pb: 3 }}>
        {title}
        <Typography component='span' variant='body2' sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
          {[room, day && formatThaiFullDate(new Date(day + 'T12:00:00'))].filter(Boolean).join('  ')}
        </Typography>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 4 }}>
        <Stack spacing={3} sx={{ pt: 3 }}>
          {children}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 4, py: 3, gap: 2 }}>
        <Button id='attendance-task-close-button' disabled={busy} onClick={onClose}>
          ปิด
        </Button>
        {confirmLabel && (
          <Button id='attendance-task-confirm-button' variant='contained' disabled={disabled} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
export default AttendanceTaskDialog;
