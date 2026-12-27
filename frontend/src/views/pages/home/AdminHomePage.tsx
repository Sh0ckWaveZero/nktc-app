'use client';

import { useContext, useMemo } from 'react';
import NextLink from 'next/link';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { formatDateForAPI, formatThaiDate, getStartOfMonth } from '@/@core/components/mui/date-picker-thai/utils';
import { apiConfig } from '@/configs/api';
import { useTermStatistics } from '@/hooks/queries/useStatistics';
import { useAdminVisitSummaryReport } from '@/hooks/queries/useVisits';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import { getErrorMessage, getRecentVisitRows, getTeacherHighlights } from './admin-home.utils';
import AdminOverviewCard from './components/AdminOverviewCard';
import RecentVisitsCard from './components/RecentVisitsCard';
import TeacherHighlightsCard from './components/TeacherHighlightsCard';

interface AdminQuickAction {
  id: string;
  path: string;
  subject: string;
  title: string;
}

const QUICK_ACTIONS: AdminQuickAction[] = [
  {
    id: 'system-statistics',
    title: 'สถิติการใช้งานระบบ',
    path: '/apps/admin/reports/statistics',
    subject: 'admin-statistics-page',
  },
  {
    id: 'check-in-daily',
    title: 'รายงานเสาธงรายวัน',
    path: '/apps/admin/reports/check-in/daily',
    subject: 'admin-report-check-in-page',
  },
  {
    id: 'activity-daily',
    title: 'รายงานกิจกรรมรายวัน',
    path: '/apps/admin/reports/activity-check-in/daily',
    subject: 'admin-activity-check-in-page',
  },
  {
    id: 'classroom-settings',
    title: 'จัดการห้องเรียน',
    path: '/apps/settings/classroom',
    subject: 'setting-system-page',
  },
  { id: 'student-list', title: 'ข้อมูลนักเรียน', path: '/apps/student/list', subject: 'student-page' },
  { id: 'teacher-list', title: 'ข้อมูลครูและบุคลากร', path: '/apps/teacher/list', subject: 'teacher-page' },
];

const AdminHomeSkeleton = () => (
  <Grid container spacing={6}>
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
    <Grid container spacing={6} id='admin-home-page'>
      <Grid size={12}>
        <Typography component='h1' variant='h5'>
          ภาพรวมวิทยาลัย
        </Typography>
        <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1, mt: 1 }}>
          <Typography variant='body2'>
            {formatThaiDate(startDate)} ถึง {formatThaiDate(endDate)}
          </Typography>
          {apiConfig.educationYears && <Typography variant='body2'>ปีการศึกษา {apiConfig.educationYears}</Typography>}
        </Stack>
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
          <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', gap: 2 }}>
            {quickActions.map((item) => (
              <Button
                key={item.id}
                id={`admin-home-quick-action-${item.id}`}
                component={NextLink}
                href={item.path}
                variant='outlined'
              >
                {item.title}
              </Button>
            ))}
          </Stack>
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
