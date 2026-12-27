import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface ResetCheckInDialogProps {
  open: boolean;
  isResetting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ResetCheckInDialog = ({ open, isResetting, onClose, onConfirm }: ResetCheckInDialogProps) => (
  <Dialog
    open={open}
    onClose={(_, reason) => {
      if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') {
        onClose();
      }
    }}
    aria-labelledby='checkin-reset-dialog-title'
    aria-describedby='checkin-reset-dialog-description'
    maxWidth='xs'
    fullWidth
    scroll='paper'
    slotProps={{
      root: {
        id: 'checkin-reset-dialog-root',
      },
      container: {
        id: 'checkin-reset-dialog-container',
      },
      paper: {
        id: 'checkin-reset-dialog',
      },
    }}
    sx={{
      height: '100dvh',
      '& .MuiDialog-container': {
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        overflowY: 'auto',
      },
      '& .MuiDialog-paper': {
        alignSelf: 'center',
        justifySelf: 'center',
        width: (theme) => `calc(100% - ${theme.spacing(8)})`,
        m: '0 !important',
        maxHeight: (theme) => `calc(100dvh - ${theme.spacing(8)})`,
        borderRadius: SHAPE_TOKENS.surface,
      },
    }}
  >
    <DialogTitle id='checkin-reset-dialog-title'>Reset ข้อมูลการเช็คชื่อ?</DialogTitle>
    <DialogContent>
      <DialogContentText id='checkin-reset-dialog-description'>
        ระบบจะลบข้อมูลที่บันทึกของห้องและวันที่นี้ เพื่อให้สามารถทดลองเช็คชื่อและบันทึกใหม่ได้อีกครั้ง
      </DialogContentText>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 3, '& .MuiButton-root': { borderRadius: SHAPE_TOKENS.control } }}>
      <Button id='checkin-reset-cancel-button' autoFocus onClick={onClose} color='inherit'>
        ยกเลิก
      </Button>
      <Button
        id='checkin-reset-confirm-button'
        onClick={onConfirm}
        variant='contained'
        color='warning'
        startIcon={<RestartAltOutlined />}
        disabled={isResetting}
      >
        ยืนยัน Reset
      </Button>
    </DialogActions>
  </Dialog>
);

export default ResetCheckInDialog;
