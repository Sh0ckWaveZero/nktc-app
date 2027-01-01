import { Box, Card, CardContent, Skeleton } from '@mui/material';

/** Stands in for a page whose content is not known yet. */
const PageSkeleton = () => (
  <Box id='page-skeleton' role='status' aria-busy='true' aria-label='กำลังโหลดหน้า'>
    <Skeleton variant='text' width={240} height={40} />
    <Skeleton variant='text' width={320} sx={{ maxWidth: '100%', mb: 4 }} />
    <Card>
      <CardContent sx={{ display: 'grid', gap: 3 }}>
        <Skeleton variant='rounded' height={48} />
        <Skeleton variant='rounded' height={280} />
      </CardContent>
    </Card>
  </Box>
);

export default PageSkeleton;
