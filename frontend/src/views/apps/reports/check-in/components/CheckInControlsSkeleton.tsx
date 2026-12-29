import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

/** Holds the place of `CheckInControls` until the teacher's classrooms arrive. */
const CheckInControlsSkeleton = () => (
  <Box
    id='checkin-controls-skeleton'
    role='status'
    aria-busy='true'
    aria-label='กำลังโหลดข้อมูลห้องเรียน'
    sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 3 }}
  >
    <Skeleton variant='rounded' width={180} height={36} />
    <Skeleton variant='rounded' width={140} height={36} />
    <Skeleton variant='rounded' height={36} sx={{ ml: { xs: 0, sm: 'auto' }, width: { xs: '100%', sm: 200 } }} />
  </Box>
);

export default CheckInControlsSkeleton;
