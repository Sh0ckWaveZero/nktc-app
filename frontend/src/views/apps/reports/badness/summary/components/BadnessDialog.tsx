import type { ReactNode } from 'react';
import { Dialog, IconButton, styled } from '@mui/material';
import { Close as CloseIcon } from '@/@core/components/icon/lucide';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

interface BadnessDialogProps {
  id: string;
  open: boolean;
  /** Names the dialog when it has no visible title. */
  label?: string;
  labelledBy?: string;
  children: ReactNode;
  onClose: () => void;
}

const BadnessDialog = ({ id, open, label, labelledBy, children, onClose }: BadnessDialogProps) => (
  <BootstrapDialog
    fullWidth
    maxWidth='xs'
    onClose={onClose}
    aria-labelledby={labelledBy}
    slotProps={{ paper: { 'aria-label': label } }}
    open={open}
  >
    <IconButton
      id={`${id}-close-button`}
      aria-label='close'
      onClick={onClose}
      sx={{
        position: 'absolute',
        right: 8,
        top: 8,
        color: (theme) => theme.palette.grey[500],
      }}
    >
      <CloseIcon />
    </IconButton>
    {children}
  </BootstrapDialog>
);

export default BadnessDialog;
