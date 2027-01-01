import { useState } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import VisitImageDropZone from '@/views/apps/visit/list/components/VisitImageDropZone';
import VisitImageLightbox from '@/views/apps/visit/list/components/VisitImageLightbox';
import VisitImageThumbnail from '@/views/apps/visit/list/components/VisitImageThumbnail';
import VisitSection from '@/views/apps/visit/list/components/VisitSection';
import { VISIT_IMAGE_SLOTS } from '@/views/apps/visit/list/visit-form';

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
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const filledSlots = VISIT_IMAGE_SLOTS.filter((slot) => images[slot] || resizingSlots.has(slot));

  const activeSlot = images[selectedSlot] ? selectedSlot : filledSlots.find((slot) => images[slot]);
  return (
    <VisitSection
      id='visit-record-images-section'
      title='รูปบ้าน'
      action={
        <Typography component='span' sx={{ fontSize: TYPE_SCALE.label.size, color: 'text.secondary' }}>
          {filledSlots.length}/{VISIT_IMAGE_SLOTS.length} รูป
        </Typography>
      }
    >
      {activeSlot !== undefined ? (
        <ButtonBase
          aria-label='ขยายรูปบ้าน'
          onClick={() => setPreviewSlot(activeSlot)}
          sx={{
            width: '100%',
            height: { xs: 200, md: 260 },
            mb: 2,
            bgcolor: 'action.hover',
            borderRadius: 2,
            overflow: 'hidden',
            cursor: 'zoom-in',
            '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
          }}
        >
          <Box
            component='img'
            alt=''
            src={images[activeSlot]}
            sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </ButtonBase>
      ) : null}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: filledSlots.length ? 'repeat(3, minmax(0, 1fr))' : '1fr',
          gap: 2,
          width: '100%',
          maxWidth: filledSlots.length ? 340 : 'none',
          ...(!filledSlots.length && { '& > :first-child': { height: { xs: 200, md: 260 }, aspectRatio: 'auto' } }),
        }}
      >
        {filledSlots.map((slot) => (
          <VisitImageThumbnail
            key={slot}
            src={resizingSlots.has(slot) ? '' : images[slot]}
            position={slot + 1}
            disabled={isSaving}
            isSelected={activeSlot === slot}
            onSelectImage={() => setSelectedSlot(slot)}
            onRemove={() => onRemoveImage(slot)}
          />
        ))}
        {filledSlots.length < VISIT_IMAGE_SLOTS.length ? (
          <VisitImageDropZone disabled={isSaving || resizingSlots.size > 0} onAddImage={onAddImage} />
        ) : null}
      </Box>

      {errorMessage ? (
        <Typography id='visit-images-error' variant='caption' sx={{ display: 'block', mt: 1, color: 'error.main' }}>
          {errorMessage}
        </Typography>
      ) : null}
      <VisitImageLightbox
        src={previewSlot === null ? null : images[previewSlot]}
        onClose={() => setPreviewSlot(null)}
      />
    </VisitSection>
  );
};

export default VisitImageFields;
