'use client';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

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
    <AppDialogTitle
      id='certificate-preview-dialog-title'
      title='เกียรติบัตรความประพฤติดี'
      onClose={onClose}
      closeId='certificate-preview-close-button'
    />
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
