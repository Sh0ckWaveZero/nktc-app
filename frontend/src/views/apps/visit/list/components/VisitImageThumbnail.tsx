import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import { Close } from '@/@core/components/icon/lucide';

interface VisitImageThumbnailProps {
  src: string;
  position: number;
  isProcessing: boolean;
  disabled: boolean;
  onPreview: () => void;
  onRemove: () => void;
}

const VisitImageThumbnail = ({
  src,
  position,
  isProcessing,
  disabled,
  onPreview,
  onRemove,
}: VisitImageThumbnailProps) => (
  <Box
    id={`visit-image-thumbnail-${position}`}
    sx={{ position: 'relative', borderRadius: 'var(--shape-control, 6px)', overflow: 'hidden', flexShrink: 0, cursor: 'zoom-in' }}
    onClick={onPreview}
  >
    {isProcessing ? (
      <Box
        sx={{
          width: 120,
          height: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'action.hover',
          borderRadius: 'var(--shape-control, 6px)',
        }}
      >
        <CircularProgress id={`visit-image-processing-${position}`} size={24} />
      </Box>
    ) : (
      <Box
        component='img'
        src={src}
        alt={`รูปบ้านที่ ${position}`}
        sx={{ width: 120, height: 90, objectFit: 'cover', display: 'block' }}
      />
    )}
    <IconButton
      id={`visit-image-remove-button-${position}`}
      aria-label={`ลบรูปบ้านที่ ${position}`}
      size='small'
      onClick={(e) => {
        e.stopPropagation();
        onRemove();
      }}
      disabled={disabled}
      sx={{
        position: 'absolute',
        top: 4,
        right: 4,
        width: 22,
        height: 22,
        bgcolor: 'rgba(0,0,0,0.55)',
        color: '#fff',
        '&:hover': { bgcolor: 'error.main' },
      }}
    >
      <Close sx={{ fontSize: '0.75rem' }} />
    </IconButton>
  </Box>
);

export default VisitImageThumbnail;
