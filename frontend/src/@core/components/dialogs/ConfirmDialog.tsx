'use client';

import { ReactNode } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent } from '@mui/material';
import AppDialogTitle from './AppDialogTitle';
import { ignoreBackdropClose } from './preventDismissClose';
import { Check, DeleteOutline } from '@/@core/components/icon/lucide';

export interface ConfirmDialogOptions {
  title: string;
  message: ReactNode;
  severity?: 'error' | 'warning' | 'info' | 'success';
  confirmText?: string;
  cancelText?: string;
  showWarning?: boolean;
  warningMessage?: string;
  disabled?: boolean;
}

interface ConfirmDialogProps {
  open: boolean;
  options: ConfirmDialogOptions;
  onClose: () => void;
  onConfirm: () => void;
  isConfirming?: boolean;
}

const ConfirmDialog = ({ open, options, onClose, onConfirm, isConfirming = false }: ConfirmDialogProps) => {
  const {
    title,
    message,
    severity = 'error',
    confirmText = 'ยืนยัน',
    cancelText = 'ยกเลิก',
    showWarning = false,
    warningMessage,
    disabled = false,
  } = options;

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth='xs'
      onClose={isConfirming ? undefined : ignoreBackdropClose(onClose)}
      aria-labelledby={`${severity}-confirm-dialog-title`}
    >
      <AppDialogTitle
        id={`${severity}-confirm-dialog-title`}
        title={title}
        description={message}
        onClose={onClose}
        closeId={`${severity}-confirm-dialog-close`}
        isCloseDisabled={isConfirming || disabled}
      />
      {showWarning && warningMessage && (
        <DialogContent>
          <Alert severity={severity}>{warningMessage}</Alert>
        </DialogContent>
      )}
      <DialogActions>
        <Button
          variant='outlined'
          color='inherit'
          onClick={onClose}
          disabled={isConfirming || disabled}
          id={`${severity}-confirm-dialog-cancel`}
        >
          {cancelText}
        </Button>
        <Button
          startIcon={severity === 'error' ? <DeleteOutline /> : <Check />}
          variant='contained'
          color={severity === 'error' ? 'error' : severity === 'warning' ? 'warning' : 'primary'}
          onClick={onConfirm}
          disabled={isConfirming || disabled}
          id={`${severity}-confirm-dialog-confirm`}
        >
          {isConfirming ? 'กำลังดำเนินการ...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
