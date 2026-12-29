import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import { Close } from '@/@core/components/icon/lucide';

interface VisitImageLightboxProps {
  src: string | null;
  onClose: () => void;
}

const VisitImageLightbox = ({ src, onClose }: VisitImageLightboxProps) => (
  <Dialog
    id='visit-image-lightbox'
    open={!!src}
    onClose={onClose}
    maxWidth='md'
    fullWidth
    slotProps={{
      backdrop: { sx: { '&&&': { backgroundColor: 'rgba(0,0,0,0.85)' } } },
      paper: {
        sx: {
          background: 'transparent',
          border: 0,
          boxShadow: 'none',
          overflow: 'visible',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
      },
    }}
  >
    <IconButton
      id='visit-image-lightbox-close'
      aria-label='ปิดรูป'
      onClick={onClose}
      sx={{
        position: 'absolute',
        top: -16,
        right: -16,
        bgcolor: 'rgba(0,0,0,0.5)',
        color: 'white',
        '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' },
      }}
    >
      <Close fontSize='small' />
    </IconButton>
    {src && (
      <Box
        component='img'
        src={src}
        alt='รูปบ้านขนาดเต็ม'
        sx={{
          width: '100%',
          maxHeight: '80vh',
          objectFit: 'contain',
          borderRadius: 'var(--shape-surface, 8px)',
          display: 'block',
        }}
      />
    )}
  </Dialog>
);

export default VisitImageLightbox;
