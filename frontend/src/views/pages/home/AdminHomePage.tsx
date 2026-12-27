'use client';

import type { ReactNode } from 'react';
import { useContext, useMemo } from 'react';
import NextLink from 'next/link';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { formatDateForAPI, formatThaiDate, getStartOfMonth } from '@/@core/components/mui/date-picker-thai/utils';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useTermStatistics } from '@/hooks/queries/useStatistics';
import { useAdminVisitSummaryReport } from '@/hooks/queries/useVisits';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { getErrorMessage, getRecentVisitRows, getTeacherHighlights } from './admin-home.utils';
import AdminOverviewCard from './components/AdminOverviewCard';
import RecentVisitsCard from './components/RecentVisitsCard';
import TeacherHighlightsCard from './components/TeacherHighlightsCard';
import PageHeader from '@/@core/components/page-header';
import CustomAvatar from '@/@core/components/mui/avatar';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Box from '@mui/material/Box';
import { FlagOutline, ClipboardCheckOutline, GoogleClassroom, AccountSchool, HumanMaleBoard, ViewDashboardOutline, ChartBar } from '@/@core/components/icon/lucide';

interface AdminQuickAction {
  id: string;
  path: string;
  subject: string;
  title: string;
  icon: ReactNode;
}

const QUICK_ACTIONS: AdminQuickAction[] = [
  {
    id: 'system-statistics',
    icon: <ChartBar />,
    title: 'สถิติการใช้งานระบบ',
    path: '/apps/admin/reports/statistics',
    subject: 'admin-statistics-page',
  },
  {
    id: 'check-in-daily',
    icon: <FlagOutline />,
    title: 'รายงานเสาธงรายวัน',
    path: '/apps/admin/reports/check-in/daily',
    subject: 'admin-report-check-in-page',
  },
  {
    id: 'activity-daily',
    icon: <ClipboardCheckOutline />,
    title: 'รายงานกิจกรรมรายวัน',
    path: '/apps/admin/reports/activity-check-in/daily',
    subject: 'admin-activity-check-in-page',
  },
  {
    id: 'classroom-settings',
    icon: <GoogleClassroom />,
    title: 'จัดการห้องเรียน',
    path: '/apps/settings/classroom',
    subject: 'setting-system-page',
  },
  {
    id: 'student-list',
    icon: <AccountSchool />,
    title: 'ข้อมูลนักเรียน',
    path: '/apps/student/list',
    subject: 'student-page',
  },
  {
    id: 'teacher-list',
    icon: <HumanMaleBoard />,
    title: 'ข้อมูลครูและบุคลากร',
    path: '/apps/teacher/list',
    subject: 'teacher-page',
  },
];

const AdminHomeSkeleton = () => (
  <Grid container spacing={{ xs: 4, md: 6 }}>
    <Grid size={12}>
      <Skeleton variant='rounded' height={64} />
    </Grid>
    <Grid size={12}>
      <Skeleton variant='rounded' height={210} />
    </Grid>
    <Grid size={{ xs: 12, lg: 6 }}>
      <Skeleton variant='rounded' height={360} />
    </Grid>
    <Grid size={{ xs: 12, lg: 6 }}>
      <Skeleton variant='rounded' height={360} />
    </Grid>
  </Grid>
);

const AdminHomePage = () => {
  const ability = useContext(AbilityContext);
  const { user } = useAuth();

  const startDate = useMemo(() => getStartOfMonth(), []);
  const endDate = useMemo(() => new Date(), []);

  const statisticsQueryParams = useMemo(
    () => ({
      startDate: formatDateForAPI(startDate),
      endDate: formatDateForAPI(endDate),
      academicYear: apiConfig.educationYears || undefined,
    }),
    [endDate, startDate],
  );

  const {
    data: statistics,
    error: statisticsError,
    isLoading: isLoadingStatistics,
  } = useTermStatistics(statisticsQueryParams);

  const {
    data: visitRows = [],
    error: visitError,
    isLoading: isLoadingVisits,
  } = useAdminVisitSummaryReport({ academicYear: apiConfig.educationYears || undefined });

  const visitTeacherCount = new Set(visitRows.map((row) => row.teacherName).filter(Boolean)).size;

  const teacherHighlights = useMemo(
    () => getTeacherHighlights(statistics?.teacherUsageStats.teacherActivityDetails ?? []),
    [statistics?.teacherUsageStats.teacherActivityDetails],
  );
  const recentVisitRows = useMemo(() => getRecentVisitRows(visitRows), [visitRows]);

  const quickActions = QUICK_ACTIONS.filter((item) => ability.can('read', item.subject));

  const statisticsErrorMessage = statisticsError
    ? getErrorMessage(statisticsError, 'ไม่สามารถโหลดสถิติการใช้งานระบบได้')
    : null;
  const visitErrorMessage = visitError ? getErrorMessage(visitError, 'ไม่สามารถโหลดสรุปรายงานเยี่ยมบ้านได้') : null;

  if (isLoadingStatistics) {
    return <AdminHomeSkeleton />;
  }

  return (
    <Grid container spacing={{ xs: 4, md: 6 }} id='admin-home-page'>
      <Grid size={12}>
        <PageHeader
          title={`สวัสดี${user?.account?.firstName ? ` ${user.account.firstName}` : ''}`}
          icon={<ViewDashboardOutline />}
          facts={[
            'ภาพรวมวิทยาลัย',
            `${formatThaiDate(startDate)} ถึง ${formatThaiDate(endDate)}`,
            apiConfig.educationYears && `ปีการศึกษา ${apiConfig.educationYears}`,
          ]}
        />
      </Grid>

      {statisticsErrorMessage && (
        <Grid size={12}>
          <Alert severity='error'>{statisticsErrorMessage}</Alert>
        </Grid>
      )}

      {visitErrorMessage && (
        <Grid size={12}>
          <Alert severity='warning'>{visitErrorMessage}</Alert>
        </Grid>
      )}

      <Grid size={12}>
        <AdminOverviewCard
          statistics={statistics}
          visitTeacherCount={visitError || isLoadingVisits ? null : visitTeacherCount}
        />
      </Grid>

      {quickActions.length > 0 && (
        <Grid size={12}>
          <Box
            component='nav'
            aria-label='เมนูลัด'
            sx={{
              display: 'grid',
              gap: { xs: 3, md: 4 },
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(3, minmax(0, 1fr))',
                xl: 'repeat(3, minmax(0, 1fr))',
              },
            }}
          >
            {quickActions.map((item) => (
              <Card key={item.id}>
                <CardActionArea
                  id={`admin-home-quick-action-${item.id}`}
                  component={NextLink}
                  href={item.path}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    gap: 3,
                    p: 4,
                  }}
                >
                  <CustomAvatar
                    aria-hidden
                    skin='light'
                    variant='rounded'
                    color='primary'
                    sx={{ width: 40, height: 40 }}
                  >
                    {item.icon}
                  </CustomAvatar>
                  <Typography sx={{ fontWeight: 500, lineHeight: 1.4 }}>{item.title}</Typography>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Grid>
      )}

      <Grid size={{ xs: 12, lg: 6 }}>
        <TeacherHighlightsCard teachers={teacherHighlights} />
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <RecentVisitsCard rows={recentVisitRows} isLoading={isLoadingVisits} isError={Boolean(visitErrorMessage)} />
      </Grid>
    </Grid>
  );
};

export default AdminHomePage;
