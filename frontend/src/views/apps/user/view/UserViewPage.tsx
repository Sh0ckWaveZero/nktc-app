'use client';

import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Icon from '@/@core/components/icon';
import { useUser } from '@/hooks/queries';
import useImageQuery from '@/hooks/useImageQuery';
import UserSecuritySection from './components/UserSecuritySection';
import UserViewSkeleton from './components/UserViewSkeleton';
import UserViewLeft from './UserViewLeft';

interface UserViewPageProps {
  id: string;
}

const UserViewPage = ({ id }: UserViewPageProps) => {
  const fromUsers = useSearchParams().get('from') === 'users';
  const { data: userData, isLoading, error } = useUser(id);
  // Extract user data (safe to do before conditional returns)
  const user = userData?.data;

  // Get user image - MUST be called before any conditional returns
  const { image, isLoading: imageLoading } = useImageQuery(user?.account?.avatar || '');

  // Handle error state
  if (error) {
    return (
      <Grid container spacing={6}>
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant='h6' color='error'>
                ไม่พบข้อมูลผู้ใช้งาน
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  if (isLoading || !userData) {
    return <UserViewSkeleton />;
  }

  // Format full name
  const fullName = user?.account
    ? `${user.account.title || ''} ${user.account.firstName || ''} ${user.account.lastName || ''}`.trim()
    : '';

  return (
    <Grid container spacing={6}>
      {/* Back button */}
      <Grid size={12}>
        <Button
          id='user-view-back-button'
          component={Link}
          href={fromUsers ? '/apps/user/list' : '/apps/teacher/list'}
          variant='text'
          startIcon={<Icon icon='mdi:arrow-left' fontSize={18} />}
          sx={{ color: 'text.secondary' }}
        >
          ย้อนกลับ
        </Button>
      </Grid>
      {/* Left sidebar with user info */}
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <UserViewLeft
          user={user}
          isLoading={imageLoading}
          image={image || undefined}
          fullName={fullName || user?.username || ''}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        <UserSecuritySection userId={id} username={user?.username} />
      </Grid>
    </Grid>
  );
};

export default UserViewPage;
