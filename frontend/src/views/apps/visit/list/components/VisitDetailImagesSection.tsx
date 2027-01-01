import { useState } from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { withContentKeys } from '@/views/apps/visit/visit-list-keys.utils';
import VisitDetailEmpty from './VisitDetailEmpty';
import VisitSection from '@/views/apps/visit/list/components/VisitSection';

interface VisitDetailImagesSectionProps {
  rowId: string;
  images: string[];
  onOpenImage: (src: string) => void;
}

const VisitDetailImagesSection = ({ rowId, images, onOpenImage }: VisitDetailImagesSectionProps) => {
  const [selected, setSelected] = useState<number>(0);
  const active = images[selected] ? selected : 0;
  const image = images[active];
  return (
    <VisitSection
      id='visit-detail-images-section'
      title='รูปบ้าน'
      action={
        image ? (
          <Typography variant='body2' color='text.secondary'>
            {images.length} รูป
          </Typography>
        ) : undefined
      }
    >
      {image ? (
        <>
          <ButtonBase
            id={`visit-detail-preview-${rowId}`}
            aria-label={`ดูรูปบ้านที่ ${active + 1} แบบเต็มจอ`}
            onClick={() => onOpenImage(image)}
            sx={{
              width: '100%',
              height: { xs: 200, md: 260 },
              bgcolor: 'action.hover',
              borderRadius: SHAPE_TOKENS.surface,
              overflow: 'hidden',
              cursor: 'zoom-in',
              '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
            }}
          >
            <Box component='img' src={image} alt='' sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </ButtonBase>
          {images.length > 1 ? (
            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              {withContentKeys(images, (src) => src).map(({ key, value: src }, index) => (
                <ButtonBase
                  key={key}
                  id={`visit-detail-image-${rowId}-${index + 1}`}
                  aria-label={`เลือกรูปบ้านที่ ${index + 1}`}
                  aria-pressed={active === index}
                  onClick={() => setSelected(index)}
                  sx={{
                    width: 76,
                    height: 56,
                    overflow: 'hidden',
                    borderRadius: 1,
                    border: 2,
                    borderColor: active === index ? 'primary.main' : 'divider',
                    '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: 2 },
                  }}
                >
                  <Box component='img' src={src} alt='' sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </ButtonBase>
              ))}
            </Box>
          ) : null}
        </>
      ) : (
        <VisitDetailEmpty kind='images' />
      )}
    </VisitSection>
  );
};

export default VisitDetailImagesSection;
