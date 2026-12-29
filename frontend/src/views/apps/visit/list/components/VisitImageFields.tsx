import { useState } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import VisitImageDropZone from '@/views/apps/visit/list/components/VisitImageDropZone';
import VisitImageThumbnail from '@/views/apps/visit/list/components/VisitImageThumbnail';
import VisitSectionTitle from '@/views/apps/visit/list/components/VisitSectionTitle';
import { VISIT_IMAGE_SLOTS } from '@/views/apps/visit/list/visit-form';
import { Close } from '@/@core/components/icon/lucide';

interface VisitImageFieldsProps {
  images: string[];
  resizingSlots: ReadonlySet<number>;
  isSaving: boolean;
  errorMessage?: string;
  onAddImage: (file: File | undefined) => void;
  onRemoveImage: (slot: number) => void;
}

const VisitImageFields = ({
  images,
  resizingSlots,
  isSaving,
  errorMessage,
  onAddImage,
  onRemoveImage,
}: VisitImageFieldsProps) => {
  const [previewSlot, setPreviewSlot] = useState<number | null>(null);
  const imageCount = images.filter(Boolean).length;

  return (
    <Box
      id='visit-record-images-section'
      sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 'var(--shape-surface, 8px)', bgcolor: 'background.paper' }}
    >
      <VisitSectionTitle>รูปบ้าน</VisitSectionTitle>

      {/* Thumbnails */}
      {images.some(Boolean) ? (
        <Stack id='visit-image-preview-list' direction='row' sx={{ flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
          {VISIT_IMAGE_SLOTS.map((slot) =>
            images[slot] ? (
              <VisitImageThumbnail
                key={slot}
                src={images[slot]}
                position={slot + 1}
                isProcessing={resizingSlots.has(slot)}
                disabled={isSaving}
                onPreview={() => setPreviewSlot(slot)}
                onRemove={() => onRemoveImage(slot)}
              />
            ) : null,
          )}
        </Stack>
      ) : null}

      {imageCount < VISIT_IMAGE_SLOTS.length ? (
        <VisitImageDropZone
          imageCount={imageCount}
          disabled={isSaving || resizingSlots.size > 0}
          onAddImage={onAddImage}
        />
      ) : null}

      {errorMessage ? (
        <Typography id='visit-images-error' variant='caption' sx={{ display: 'block', mt: 1, color: 'error.main' }}>
          {errorMessage}
        </Typography>
      ) : null}
      {previewSlot !== null && images[previewSlot] ? (
        <Dialog
          id='visit-image-preview-dialog'
          open
          onClose={() => setPreviewSlot(null)}
          maxWidth={false}
          sx={{ '& .MuiDialog-paper': { bgcolor: 'transparent', border: 0, boxShadow: 'none', m: 2 } }}
        >
          <Box sx={{ position: 'relative' }}>
            <Box
              component='img'
              src={images[previewSlot]}
              alt={`รูปบ้านที่ ${previewSlot + 1}`}
              sx={{
                display: 'block',
                maxWidth: '90vw',
                maxHeight: '85vh',
                borderRadius: 'var(--shape-surface, 8px)',
                objectFit: 'contain',
              }}
            />
            <IconButton
              id='visit-image-preview-close-button'
              aria-label='ปิดรูป'
              onClick={() => setPreviewSlot(null)}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'rgba(0,0,0,0.55)',
                color: '#fff',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
              }}
            >
              <Close />
            </IconButton>
          </Box>
        </Dialog>
      ) : null}
    </Box>
  );
};

export default VisitImageFields;
