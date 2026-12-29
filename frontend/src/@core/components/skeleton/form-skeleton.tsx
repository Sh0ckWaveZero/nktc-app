import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';

interface FormSkeletonProps {
  id: string;
  /** Read by screen readers in place of the empty shapes. */
  label: string;
  fieldCount?: number;
  hasPhoto?: boolean;
}

/** Placeholder for a two-column form with an optional 120px photo on top. */
const FormSkeleton = ({ id, label, fieldCount = 6, hasPhoto = false }: FormSkeletonProps) => (
  <Box id={id} role='status' aria-busy='true' aria-label={label}>
    <Grid container spacing={{ xs: 3, sm: 4 }}>
      {hasPhoto && (
        <Grid size={12} sx={{ display: 'flex', alignItems: 'center', gap: 3.5 }}>
          <Skeleton variant='rounded' width={120} height={120} sx={{ flexShrink: 0 }} />
          <Skeleton variant='rounded' width={150} height={38} />
        </Grid>
      )}
      {Array.from({ length: fieldCount }, (_, index) => (
        <Grid key={index} size={{ xs: 12, sm: 6 }}>
          <Skeleton variant='text' width='35%' />
          <Skeleton variant='rounded' height={40} />
        </Grid>
      ))}
      <Grid size={12}>
        <Skeleton variant='rounded' width={120} height={38} />
      </Grid>
    </Grid>
  </Box>
);

export default FormSkeleton;
