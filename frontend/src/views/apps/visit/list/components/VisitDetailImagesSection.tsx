import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import { withContentKeys } from '@/views/apps/visit/visit-list-keys.utils';
import VisitSection from '@/views/apps/visit/list/components/VisitSection';

interface VisitDetailImagesSectionProps {
  rowId: string;
  images: string[];
  onOpenImage: (src: string) => void;
}

const VisitDetailImagesSection = ({ rowId, images, onOpenImage }: VisitDetailImagesSectionProps) => (
  <VisitSection id='visit-detail-images-section' title='รูปบ้าน'>
    {images.length ? (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: { xs: 2, sm: 3 } }}>
        {withContentKeys(images, (image) => image).map(({ key, value: image }, index) => (
          <ButtonBase
            key={key}
            id={`visit-detail-image-${rowId}-${index + 1}`}
            aria-label={`ดูรูปบ้านที่ ${index + 1}`}
            onClick={() => onOpenImage(image)}
            sx={{ borderRadius: SHAPE_TOKENS.surface, overflow: 'hidden', border: 1, borderColor: 'divider' }}
          >
            <Box
              component='img'
              src={image}
              alt=''
              sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }}
            />
          </ButtonBase>
        ))}
      </Box>
    ) : (
      <Typography id='visit-detail-no-images-empty' sx={{ fontSize: TYPE_SCALE.label.size, color: 'text.secondary' }}>
        ยังไม่มีรูปบ้าน
      </Typography>
    )}
  </VisitSection>
);

export default VisitDetailImagesSection;
