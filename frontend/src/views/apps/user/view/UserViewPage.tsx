'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AccountOutline, AccountSearchOutline } from '@/@core/components/icon/lucide';
import PageHeader from '@/@core/components/page-header';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { useMay } from '@/hooks/useMay';
import { useUser, useUserSecurityStatus } from '@/hooks/queries';
import useImageQuery from '@/hooks/useImageQuery';
import { userReturnPath } from '@/utils/user-profile-navigation';
import UserProfileSection from './components/UserProfileSection';
import UserSecuritySection from './components/UserSecuritySection';
import UserViewHeader, { type UserSecuritySummary } from './components/UserViewHeader';
import UserViewSkeleton from './components/UserViewSkeleton';
import type { ViewedUser } from './utils/userViewFormat';

interface UserViewPageProps {
  id: string;
}

const UserViewError = ({ backHref, fromUsers }: { backHref: string; fromUsers: boolean }) => (
  <Stack spacing={{ xs: 4, md: 5 }}>
    <PageHeader
      id='user-view-error-header'
      icon={<AccountOutline />}
      title='ข้อมูลผู้ใช้'
      breadcrumb={[
        { label: fromUsers ? 'รายชื่อผู้ใช้งาน' : 'รายชื่อครู', href: backHref },
        { label: 'ไม่พบข้อมูล' },
      ]}
    />
    <Card>
      <CardContent
        sx={{
          py: { xs: 8, sm: 10 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 2,
        }}
      >
        <Box
          aria-hidden='true'
          sx={(theme) => ({
            width: 56,
            height: 56,
            borderRadius: SHAPE_TOKENS.circle,
            display: 'grid',
            placeItems: 'center',
            backgroundColor: DESIGN_COLORS.softStatus.neutral.light[0],
            color: DESIGN_COLORS.softStatus.neutral.light[1],
            ...theme.applyStyles('dark', {
              backgroundColor: DESIGN_COLORS.softStatus.neutral.dark[0],
              color: DESIGN_COLORS.softStatus.neutral.dark[1],
            }),
          })}
        >
          <AccountSearchOutline fontSize={28} />
        </Box>
        <Typography variant='h6' component='h2' sx={{ fontWeight: 600 }}>
          ไม่พบข้อมูลผู้ใช้งาน
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 400 }}>
          บัญชีนี้อาจถูกลบ หรือคุณไม่มีสิทธิ์เข้าถึง
        </Typography>
        <Button id='user-view-back-button' component={Link} href={backHref} variant='outlined' sx={{ mt: 2 }}>
          ย้อนกลับ
        </Button>
      </CardContent>
    </Card>
  </Stack>
);

const UserViewPage = ({ id }: UserViewPageProps) => {
  const searchParams = useSearchParams();
  const fromUsers = searchParams?.get('from') === 'users';
  const defaultBackHref = fromUsers ? '/apps/user/list' : '/apps/teacher/list';
  // userReturnPath only lets through /home and /apps paths of this site, and the value only fills a back link.
  // react-doctor-disable-next-line react-doctor/url-prefilled-privileged-action
  const backHref = userReturnPath(searchParams?.get('returnTo'), defaultBackHref);
  const mayReadSecurity = useMay('accounts.read');
  const { data: userData, isLoading, error } = useUser(id);
  const user = userData?.data as ViewedUser | undefined;
  const avatarUrl = user?.account?.avatar ?? '';
  const { image, isLoading: isImageLoading } = useImageQuery(avatarUrl);
  const { data: securityRes, isLoading: isSecurityLoading } = useUserSecurityStatus(mayReadSecurity ? id : '');
  const security = securityRes?.data as UserSecuritySummary | undefined;

  if (error) {
    return <UserViewError backHref={backHref} fromUsers={fromUsers} />;
  }

  if (isLoading || !userData || !user) {
    return <UserViewSkeleton />;
  }

  return (
    <Stack id='user-view-container' spacing={{ xs: 4, md: 5 }}>
      <UserViewHeader
        user={user}
        backHref={backHref}
        image={avatarUrl ? image : null}
        isImageLoading={isImageLoading}
        canReadSecurity={mayReadSecurity}
        security={security}
        isSecurityLoading={isSecurityLoading}
      />
      <UserProfileSection user={user} />
      <UserSecuritySection userId={id} username={user.username} />
    </Stack>
  );
};

export default UserViewPage;
