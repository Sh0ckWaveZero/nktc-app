'use client';

import { ReactElement, Ref, forwardRef } from 'react';
import { Button, Dialog, DialogActions, DialogContent } from '@mui/material';
import Fade, { FadeProps } from '@mui/material/Fade';
import Alert from '@mui/material/Alert';
import IconifyIcon from '@/@core/components/icon';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';

const Transition = forwardRef(function Transition(
  props: FadeProps & { children?: ReactElement<any, any> },
  ref: Ref<unknown>,
) {
  return <Fade ref={ref} {...props} />;
});

interface ConfirmResetDialogProps {
  open: boolean;
  title: string;
  description: string;
  warning?: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  dialogId?: string;
  onConfirm: () => void;
  onClose: () => void;
}

const ConfirmResetDialog = ({
  open,
  title,
  description,
  warning,
  confirmText = 'ยืนยันการรีเซ็ต',
  cancelText = 'ยกเลิก',
  loading = false,
  dialogId,
  onConfirm,
  onClose,
}: ConfirmResetDialogProps) => {
  const idPrefix = dialogId ? `${dialogId}-` : '';
  return (
    <Dialog
      fullWidth
      open={open}
      maxWidth='sm'
      onClose={ignoreBackdropClose(onClose)}
      slots={{ transition: Transition }}
      aria-labelledby={dialogId ? `${idPrefix}dialog-title` : undefined}
    >
      <AppDialogTitle
        id={dialogId ? `${idPrefix}dialog-title` : undefined}
        title={title}
        description={description}
        onClose={onClose}
        closeId={dialogId ? `${idPrefix}close-btn` : undefined}
      />
      {warning && (
        <DialogContent>
          <Alert severity='warning'>{warning}</Alert>
        </DialogContent>
      )}
      <DialogActions>
        <Button
          variant='outlined'
          color='inherit'
          id={dialogId ? `${idPrefix}cancel-btn` : undefined}
          disabled={loading}
          onClick={onClose}
        >
          {cancelText}
        </Button>
        <Button
          id={dialogId ? `${idPrefix}confirm-btn` : undefined}
          variant='contained'
          color='error'
          disabled={loading}
          onClick={onConfirm}
          startIcon={<IconifyIcon icon='mdi:lock-reset' />}
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmResetDialog;
