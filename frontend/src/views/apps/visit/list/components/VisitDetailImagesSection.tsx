import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import VisitSectionTitle from '@/views/apps/visit/list/components/VisitSectionTitle';
import { withContentKeys } from '@/views/apps/visit/visit-list-keys.utils';

interface VisitDetailImagesSectionProps {
  rowId: string;
  images: string[];
  onOpenImage: (src: string) => void;
}

const VisitDetailImagesSection = ({ rowId, images, onOpenImage }: VisitDetailImagesSectionProps) => (
  <Box
    id='visit-detail-images-section'
    sx={{
      p: { xs: 2, sm: 2.5 },
      borderRadius: 'var(--shape-surface, 8px)',
      bgcolor: 'background.paper',
    }}
  >
    <VisitSectionTitle>รูปบ้าน</VisitSectionTitle>
    {images.length ? (
      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
        {withContentKeys(images, (image) => image).map(({ key, value: image }, index) => (
          <Grid key={key} size={{ xs: 4 }}>
            <Box
              id={`visit-detail-image-${rowId}-${index + 1}`}
              component='button'
              type='button'
              aria-label={`ดูรูปบ้านที่ ${index + 1}`}
              onClick={() => onOpenImage(image)}
              sx={{
                display: 'block',
                width: '100%',
                p: 0,
                border: 0,
                bgcolor: 'transparent',
                borderRadius: 'var(--shape-control, 6px)',
                overflow: 'hidden',
                cursor: 'pointer',
              }}
            >
              <Box
                component='img'
                src={image}
                alt=''
                sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }}
              />
            </Box>
          </Grid>
        ))}
      </Grid>
    ) : (
      <Typography id='visit-detail-no-images-empty' variant='body2'>
        ยังไม่มีรูปบ้าน
      </Typography>
    )}
  </Box>
);

export default VisitDetailImagesSection;
