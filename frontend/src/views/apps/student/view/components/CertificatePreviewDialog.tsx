'use client';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';

import { Close } from '@/@core/components/icon/lucide';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface CertificatePreviewDialogProps {
  open: boolean;
  pdfData: string | null;
  onClose: () => void;
}

/** ไดอะล็อกเต็มจอแสดงตัวอย่างเกียรติบัตรความประพฤติดีแบบ PDF */
const CertificatePreviewDialog = ({ open, pdfData, onClose }: CertificatePreviewDialogProps) => (
  <Dialog
    fullWidth
    maxWidth='xl'
    sx={{
      '& .MuiDialog-paper': { width: '100%', height: '100%' },
      '& .MuiDialogContent-root': { padding: 2 },
    }}
    onClose={onClose}
    aria-labelledby='certificate-preview-dialog-title'
    open={open}
  >
    <DialogTitle id='certificate-preview-dialog-title' sx={{ m: 0, p: 2 }}>
      เกียรติบัตรความประพฤติดี
      <IconButton
        id='certificate-preview-close-button'
        aria-label='ปิด'
        onClick={onClose}
        sx={{ position: 'absolute', right: 8, top: 8, color: 'text.secondary' }}
      >
        <Close />
      </IconButton>
    </DialogTitle>
    <DialogContent>
      {pdfData && (
        <Box
          component='embed'
          src={pdfData}
          type='application/pdf'
          aria-label='ตัวอย่างเกียรติบัตรความประพฤติดี'
          width='100%'
          height='100%'
          sx={{ borderRadius: SHAPE_TOKENS.surface }}
        />
      )}
    </DialogContent>
  </Dialog>
);

export default CertificatePreviewDialog;
