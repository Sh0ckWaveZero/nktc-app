import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

const UserViewSkeleton = () => (
  <Grid container spacing={6} id='user-view-skeleton' role='status' aria-busy='true' aria-label='กำลังโหลดข้อมูลผู้ใช้งาน'>
    <Grid size={12}>
      <Skeleton variant='rounded' width={104} height={38} />
    </Grid>
    <Grid size={{ xs: 12, md: 5, lg: 4 }}>
      <Card>
        <CardContent sx={{ pt: 15, display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
          <Skeleton variant='rounded' width={120} height={120} sx={{ mb: 4 }} />
          <Skeleton variant='text' width='60%' height={32} />
        </CardContent>
        <CardContent>
          {['80%', '55%', '70%', '60%', '75%', '65%'].map((width) => (
            <Skeleton key={width} variant='text' width={width} sx={{ mb: 2 }} />
          ))}
        </CardContent>
      </Card>
    </Grid>
    <Grid size={{ xs: 12, md: 7, lg: 8 }}>
      <Card>
        <Box sx={{ px: { xs: 4, sm: 5 }, py: 3.5 }}>
          <Skeleton variant='text' width='40%' height={28} />
          <Skeleton variant='text' width='60%' />
        </Box>
        <Stack divider={<Divider flexItem />} sx={{ borderTop: 1, borderColor: 'divider' }}>
          {['password', 'mfa', 'passkey'].map((method) => (
            <Stack
              key={method}
              direction='row'
              spacing={3}
              sx={{ alignItems: 'center', px: { xs: 4, sm: 5 }, py: 4 }}
            >
              <Skeleton variant='rounded' width={36} height={36} sx={{ flexShrink: 0 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Skeleton variant='text' width='42%' height={24} />
                <Skeleton variant='text' width='68%' />
              </Box>
              <Skeleton variant='rounded' width={124} height={32} sx={{ flexShrink: 0 }} />
            </Stack>
          ))}
        </Stack>
      </Card>
    </Grid>
  </Grid>
);

export default UserViewSkeleton;
