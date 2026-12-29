import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';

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
      {['mfa', 'passkey'].map((method) => (
        <Card key={method} sx={{ mb: 6 }}>
          <CardContent>
            <Skeleton variant='text' width='45%' height={32} />
            <Skeleton variant='text' width='25%' />
          </CardContent>
        </Card>
      ))}
    </Grid>
  </Grid>
);

export default UserViewSkeleton;
