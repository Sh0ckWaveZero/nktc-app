import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { Close } from '@/@core/components/icon/lucide';

interface VisitImageThumbnailProps {
  /** Empty while the photo is still being resized. */
  src: string;
  position: number;
  disabled: boolean;
  onPreview: () => void;
  onRemove: () => void;
}

const VisitImageThumbnail = ({ src, position, disabled, onPreview, onRemove }: VisitImageThumbnailProps) => (
  <Box
    id={`visit-image-thumbnail-${position}`}
    sx={{
      position: 'relative',
      display: 'grid',
      aspectRatio: '4 / 3',
      border: 1,
      borderColor: 'divider',
      borderRadius: SHAPE_TOKENS.surface,
      overflow: 'hidden',
    }}
  >
    {src ? (
      <>
        <ButtonBase
          id={`visit-image-preview-button-${position}`}
          aria-label={`ดูรูปบ้านที่ ${position}`}
          onClick={onPreview}
          sx={{ minHeight: 0, cursor: 'zoom-in' }}
        >
          <Box component='img' src={src} alt='' sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </ButtonBase>
        <IconButton
          id={`visit-image-remove-button-${position}`}
          aria-label={`ลบรูปบ้านที่ ${position}`}
          size='small'
          onClick={onRemove}
          disabled={disabled}
          sx={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 32,
            height: 32,
            bgcolor: 'background.paper',
            color: 'text.primary',
            boxShadow: 1,
            '&:hover': { bgcolor: 'error.main', color: 'error.contrastText' },
          }}
        >
          <Close sx={{ fontSize: 16 }} />
        </IconButton>
      </>
    ) : (
      <CircularProgress id={`visit-image-processing-${position}`} size={24} sx={{ placeSelf: 'center' }} />
    )}
  </Box>
);

export default VisitImageThumbnail;
