'use client';

import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';

import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';

import AdminHomePage from './AdminHomePage';
import TeacherHomePage from './TeacherHomePage';

const HomeSkeleton = () => (
  <Grid
    container
    spacing={{ xs: 4, md: 6 }}
    id='home-page-skeleton'
    role='status'
    aria-busy='true'
    aria-label='กำลังโหลดหน้าหลัก'
  >
    <Grid size={12}>
      <Skeleton variant='rounded' height={40} sx={{ maxWidth: 280 }} />
    </Grid>
    <Grid size={{ xs: 12, md: 6 }}>
      <Skeleton variant='rounded' height={220} />
    </Grid>
    <Grid size={{ xs: 12, md: 6 }}>
      <Skeleton variant='rounded' height={220} />
    </Grid>
    <Grid size={12}>
      <Skeleton variant='rounded' height={260} />
    </Grid>
  </Grid>
);

const HomePage = () => {
  const auth = useAuth();
  const { isAdmin } = useRole();

  if (!auth.isInitialized || auth.loading) {
    return <HomeSkeleton />;
  }

  return isAdmin ? <AdminHomePage /> : <TeacherHomePage />;
};

export default HomePage;
