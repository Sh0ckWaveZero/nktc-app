'use client';

import type { ReactNode } from 'react';
import { useContext, useMemo } from 'react';
import NextLink from 'next/link';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import DashboardHeader from '@/@core/components/dashboard/DashboardHeader';
import { formatDateForAPI, formatThaiDate, getStartOfMonth } from '@/@core/components/mui/date-picker-thai/utils';
import {
  AccountSchool,
  ChartBar,
  ClipboardCheckOutline,
  FlagOutline,
  GoogleClassroom,
  HumanMaleBoard,
} from '@/@core/components/icon/lucide';
import { formatFullDateThai } from '@/utils/datetime';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useTermStatistics } from '@/hooks/queries/useStatistics';
import { useAdminVisitSummaryReport } from '@/hooks/queries/useVisits';
import { useMay, type PermissionRule } from '@/hooks/useMay';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import Can from '@/layouts/components/acl/Can';
import { getErrorMessage, getInactiveTeachers, getRecentVisitRows, getTeacherHighlights } from './admin-home.utils';
import { getGreeting } from './greeting.utils';
import AttendanceWidget from './components/AttendanceWidget';
import HomeVisitsWidget from './components/HomeVisitsWidget';
import QuickActionTiles from './components/QuickActionTiles';
import TeacherCheckInWidget from './components/TeacherCheckInWidget';
import TeachersToFollowUpWidget from './components/TeachersToFollowUpWidget';
import TopTeachersWidget from './components/TopTeachersWidget';

interface AdminQuickAction {
  id: string;
  title: string;
  path: string;
  subject: string;
  icon: ReactNode;
  placement: 'header' | 'tiles';
  variant?: 'outlined' | 'contained';
}

const FOLLOW_UP_LIMIT = 6;

const GRID_SX = {
  display: 'grid',
  gap: { xs: 3, md: 4 },
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' },
} as const;

const QUICK_ACTIONS: AdminQuickAction[] = [
  {
    id: 'system-statistics',
    icon: <ChartBar />,
    title: 'สถิติการใช้งานระบบ',
    path: '/apps/admin/reports/statistics',
    subject: 'admin-statistics-page',
    placement: 'header',
    variant: 'outlined',
  },
  {
    id: 'check-in-daily',
    icon: <FlagOutline />,
    title: 'รายงานเสาธงรายวัน',
    path: '/apps/admin/reports/check-in/daily',
    subject: 'admin-report-check-in-page',
    placement: 'header',
    variant: 'contained',
  },
  {
    id: 'activity-daily',
    icon: <ClipboardCheckOutline />,
    title: 'รายงานกิจกรรมรายวัน',
    path: '/apps/admin/reports/activity-check-in/daily',
    subject: 'admin-activity-check-in-page',
    placement: 'tiles',
  },
  {
    id: 'classroom-settings',
    icon: <GoogleClassroom />,
    title: 'จัดการห้องเรียน',
    path: '/apps/settings/classroom',
    subject: 'setting-system-page',
    placement: 'tiles',
  },
  {
    id: 'student-list',
    icon: <AccountSchool />,
    title: 'ข้อมูลนักเรียน',
    path: '/apps/student/list',
    subject: 'student-page',
    placement: 'tiles',
  },
  {
    id: 'teacher-list',
    icon: <HumanMaleBoard />,
    title: 'ข้อมูลครูและบุคลากร',
    path: '/apps/teacher/list',
    subject: 'teacher-page',
    placement: 'tiles',
  },
];

const AdminHomeSkeleton = () => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <Skeleton variant='rounded' height={48} />
    <Skeleton variant='rounded' height={36} />
    <Skeleton variant='rounded' height={440} />
    <Skeleton variant='rounded' height={320} />
    <Skeleton variant='rounded' height={88} />
  </Stack>
);

const HOME_VISITS_RULE: PermissionRule = ['visits.read', 'visits.all'];

/** The home visit summary, requested only by a role that may read every advisor's visits. */
const useHomeVisits = () => {
  const mayReadVisits = useMay(HOME_VISITS_RULE);
  const {
    data: visitRows = [],
    error: visitError,
    isLoading: isLoadingVisits,
  } = useAdminVisitSummaryReport({ academicYear: apiConfig.educationYears || undefined }, { enabled: mayReadVisits });

  const visitTeacherCount = new Set(visitRows.map((row) => row.teacherName).filter(Boolean)).size;

  const recentVisitRows = useMemo(() => getRecentVisitRows(visitRows), [visitRows]);
  const visitErrorMessage = visitError ? getErrorMessage(visitError, 'ไม่สามารถโหลดสรุปรายงานเยี่ยมบ้านได้') : null;

  return {
    rows: recentVisitRows,
    visitTeacherCount: visitError || isLoadingVisits ? null : visitTeacherCount,
    isLoading: isLoadingVisits,
    errorMessage: visitErrorMessage,
  };
};

const AdminHomePage = () => {
  const ability = useContext(AbilityContext);
  const { user } = useAuth();
  const mayReadStatistics = useMay('statistics.read');
  const homeVisits = useHomeVisits();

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
  } = useTermStatistics(statisticsQueryParams, { enabled: mayReadStatistics });

  const teacherHighlights = useMemo(
    () => getTeacherHighlights(statistics?.teacherUsageStats.teacherActivityDetails ?? []),
    [statistics?.teacherUsageStats.teacherActivityDetails],
  );

  const greeting = getGreeting(endDate);
  const todayLabel = formatFullDateThai(endDate);
  const fullName = `${user?.account?.firstName ?? ''} ${user?.account?.lastName ?? ''}`.trim();

  const allowedActions = QUICK_ACTIONS.filter((item) => ability.can('read', item.subject));
  const headerActions = allowedActions.filter((item) => item.placement === 'header');
  const tileActions = allowedActions
    .filter((item) => item.placement === 'tiles')
    .map(({ id, title, path, icon }) => ({ id, title, path, icon }));

  const statisticsErrorMessage = statisticsError
    ? getErrorMessage(statisticsError, 'ไม่สามารถโหลดสถิติการใช้งานระบบได้')
    : null;

  if (isLoadingStatistics) {
    return <AdminHomeSkeleton />;
  }

  return (
    <Box id='admin-home-page' sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 4, md: 6 } }}>
      <DashboardHeader
        id='admin-home-header'
        title={`${greeting} ${fullName}`.trim()}
        description={[
          todayLabel,
          `${formatThaiDate(startDate)} ถึง ${formatThaiDate(endDate)}`,
          apiConfig.educationYears && `ปีการศึกษา ${apiConfig.educationYears}`,
        ]}
        actions={headerActions.map((item) => (
          <Button
            key={item.id}
            id={`admin-home-header-action-${item.id}`}
            component={NextLink}
            href={item.path}
            variant={item.variant}
            size='small'
            startIcon={item.icon}
          >
            {item.title}
          </Button>
        ))}
      />

      {statisticsErrorMessage && <Alert severity='error'>{statisticsErrorMessage}</Alert>}

      {homeVisits.errorMessage && <Alert severity='warning'>{homeVisits.errorMessage}</Alert>}

      <Can permission={{ anyOf: ['statistics.read', 'visits.all'] }}>
        <Box sx={GRID_SX}>
          <Can permission='statistics.read'>
            <Box sx={{ gridColumn: { lg: 'span 2', xl: 'span 2' }, minWidth: 0 }}>
              <AttendanceWidget
                statistics={statistics}
                showReportLink={ability.can('read', 'admin-report-check-in-page')}
              />
            </Box>
          </Can>
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 3, md: 4 },
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))', xl: 'minmax(0, 1fr)' },
              minWidth: 0,
            }}
          >
            <Can permission='statistics.read'>
              <TeacherCheckInWidget teacherStats={statistics?.teacherUsageStats} />
            </Can>
            <Can permission={HOME_VISITS_RULE}>
              <HomeVisitsWidget
                rows={homeVisits.rows}
                visitTeacherCount={homeVisits.visitTeacherCount}
                isLoading={homeVisits.isLoading}
                isError={Boolean(homeVisits.errorMessage)}
                showReportLink={ability.can('read', 'admin-visit-report-page')}
              />
            </Can>
          </Box>
        </Box>
      </Can>

      <Can permission='statistics.read'>
        <Box sx={GRID_SX}>
          <Box sx={{ gridColumn: { lg: 'span 2', xl: 'span 2' }, minWidth: 0 }}>
            <TeachersToFollowUpWidget
              teachers={getInactiveTeachers(
                statistics?.teacherUsageStats.teacherActivityDetails ?? [],
                FOLLOW_UP_LIMIT,
              )}
              count={statistics?.teacherUsageStats.inactiveTeachers ?? 0}
              dateRangeText={`${formatThaiDate(startDate)} ถึง ${formatThaiDate(endDate)}`}
              showStatisticsLink={ability.can('read', 'admin-statistics-page')}
            />
          </Box>
          <TopTeachersWidget teachers={teacherHighlights} />
        </Box>
      </Can>

      {tileActions.length > 0 && <QuickActionTiles actions={tileActions} />}
    </Box>
  );
};

export default AdminHomePage;
