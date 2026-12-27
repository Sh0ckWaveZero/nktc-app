'use client';

import { useContext, useMemo } from 'react';
import NextLink from 'next/link';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { formatDateForAPI, formatThaiDate, getStartOfMonth } from '@/@core/components/mui/date-picker-thai/utils';
import { apiConfig } from '@/configs/api';
import { useTermStatistics } from '@/hooks/queries/useStatistics';
import { useAdminVisitSummaryReport } from '@/hooks/queries/useVisits';
import { AbilityContext } from '@/layouts/components/acl/Can';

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

const numberFormatter = new Intl.NumberFormat('th-TH');

const formatCount = (value?: number) => (value === undefined ? '-' : numberFormatter.format(value));

const formatDisplayDate = (value?: string | null) => {
  if (!value) {
    return '-';
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return parsedDate.toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getAdminVisitRecordedAt = (value: { latestRecordedAt?: string; visitDate: string }) => {
  return value.latestRecordedAt || value.visitDate;
};

const getErrorMessage = (error: unknown, fallbackMessage: string) => {
  if (typeof error === 'object' && error !== null) {
    const response =
      'response' in error ? (error as { response?: { data?: { message?: unknown } } }).response : undefined;

    if (typeof response?.data?.message === 'string') {
      return response.data.message;
    }

    const errorMessage = 'message' in error ? (error as { message?: unknown }).message : undefined;

    if (typeof errorMessage === 'string') {
      return errorMessage;
    }
  }

  return fallbackMessage;
};

interface StatProps {
  label: string;
  value: string;
  detail?: string;
}

const Stat = ({ label, value, detail }: StatProps) => (
  <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
    <Typography variant='body2'>{label}</Typography>
    <Typography variant='h5' component='p' sx={{ my: 1 }}>
      {value}
    </Typography>
    {detail && <Typography variant='body2'>{detail}</Typography>}
  </Grid>
);

const cardTitleSlotProps = { title: { variant: 'h6', component: 'h2' } } as const;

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

  const teacherHighlights = useMemo(() => {
    return [...(statistics?.teacherUsageStats.teacherActivityDetails ?? [])]
      .sort((left, right) => {
        if (right.checkInCount !== left.checkInCount) {
          return right.checkInCount - left.checkInCount;
        }

        return (right.lastCheckInDate || '').localeCompare(left.lastCheckInDate || '');
      })
      .slice(0, 5);
  }, [statistics?.teacherUsageStats.teacherActivityDetails]);

  const dailyHighlights = useMemo(() => {
    const dailyBreakdown = statistics?.dailyBreakdown ?? [];

    if (dailyBreakdown.length === 0) {
      return {
        bestDay: null,
        worstDay: null,
      };
    }

    const sortedByAttendance = [...dailyBreakdown].sort((left, right) => left.attendanceRate - right.attendanceRate);

    return {
      bestDay: sortedByAttendance[sortedByAttendance.length - 1] ?? null,
      worstDay: sortedByAttendance[0] ?? null,
    };
  }, [statistics?.dailyBreakdown]);

  const recentVisitRows = useMemo(() => {
    return [...visitRows]
      .sort(
        (left, right) =>
          new Date(getAdminVisitRecordedAt(right)).getTime() - new Date(getAdminVisitRecordedAt(left)).getTime(),
      )
      .slice(0, 5);
  }, [visitRows]);

  const quickActions = QUICK_ACTIONS.filter((item) => ability.can('read', item.subject));

  const statisticsErrorMessage = statisticsError
    ? getErrorMessage(statisticsError, 'ไม่สามารถโหลดสถิติการใช้งานระบบได้')
    : null;
  const visitErrorMessage = visitError ? getErrorMessage(visitError, 'ไม่สามารถโหลดสรุปรายงานเยี่ยมบ้านได้') : null;

  if (isLoadingStatistics) {
    return (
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
  }

  const checkInStats = statistics?.studentCheckInStats;
  const teacherStats = statistics?.teacherUsageStats;
  const attendanceTotals = [
    { label: 'มา', value: checkInStats?.totals.present, color: 'success.main' },
    { label: 'สาย', value: checkInStats?.totals.late, color: 'warning.main' },
    { label: 'ลา', value: checkInStats?.totals.leave, color: 'info.main' },
    { label: 'ขาด', value: checkInStats?.totals.absent, color: 'error.main' },
    { label: 'ฝึกงาน', value: checkInStats?.totals.internship, color: 'text.disabled' },
  ];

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
        <Card id='admin-home-overview-card'>
          <CardContent>
            <Grid container spacing={6}>
              <Stat
                label='เข้าแถวเฉลี่ย'
                value={checkInStats ? `${checkInStats.averageAttendanceRate.toFixed(2)}%` : '-'}
                detail={checkInStats && `จาก ${formatCount(checkInStats.totalCheckInDays)} วันที่มีการเช็คชื่อ`}
              />
              <Stat label='นักเรียนทั้งหมด' value={`${formatCount(statistics?.summary.scope.totalStudents)} คน`} />
              <Stat
                label='ครูที่เช็คชื่อ'
                value={`${formatCount(teacherStats?.activeTeachers)} จาก ${formatCount(
                  teacherStats?.totalTeachers,
                )} คน`}
                detail={teacherStats && `ยังไม่เช็คชื่อ ${formatCount(teacherStats.inactiveTeachers)} คน`}
              />
              <Stat
                label='ครูที่บันทึกเยี่ยมบ้าน'
                value={visitError || isLoadingVisits ? '-' : `${formatCount(visitTeacherCount)} คน`}
              />
              <Grid size={12}>
                <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 5, rowGap: 1 }}>
                  {attendanceTotals.map((item) => (
                    <Stack key={item.label} direction='row' sx={{ alignItems: 'center', gap: 1.5 }}>
                      <Box aria-hidden sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
                      <Typography variant='body2'>
                        {item.label} {formatCount(item.value)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Grid>
              {dailyHighlights.bestDay && dailyHighlights.worstDay && (
                <Grid size={12}>
                  <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 5, rowGap: 1 }}>
                    <Typography variant='body2'>
                      เข้าแถวมากที่สุด {formatDisplayDate(dailyHighlights.bestDay.date)} (
                      {dailyHighlights.bestDay.attendanceRate.toFixed(2)}%)
                    </Typography>
                    <Typography variant='body2'>
                      เข้าแถวน้อยที่สุด {formatDisplayDate(dailyHighlights.worstDay.date)} (
                      {dailyHighlights.worstDay.attendanceRate.toFixed(2)}%)
                    </Typography>
                  </Stack>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>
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
        <Card sx={{ height: '100%' }}>
          <CardHeader title='ครูที่เช็คชื่อมากที่สุด' sx={{ px: 6 }} slotProps={cardTitleSlotProps} />
          {teacherHighlights.length > 0 ? (
            <List disablePadding sx={{ pb: 2 }}>
              {teacherHighlights.map((teacher) => (
                <ListItem key={teacher.teacherDbId} sx={{ px: 6, gap: 4 }}>
                  <ListItemText primary={teacher.teacherName} secondary={teacher.department || 'ไม่ระบุแผนก'} />
                  <ListItemText
                    primary={`${formatCount(teacher.checkInCount)} ครั้ง`}
                    secondary={`ล่าสุด ${formatDisplayDate(teacher.lastCheckInDate)}`}
                    sx={{ flex: '0 0 auto', textAlign: 'right' }}
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <CardContent sx={{ pt: 0 }}>
              <Typography variant='body2'>ยังไม่มีครูเช็คชื่อในช่วงวันที่นี้</Typography>
            </CardContent>
          )}
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <Card sx={{ height: '100%' }}>
          <CardHeader
            title='เยี่ยมบ้านล่าสุด'
            sx={{ px: 6 }}
            slotProps={cardTitleSlotProps}
            action={
              <Button
                id='admin-home-open-visit-report-button'
                component={NextLink}
                href='/apps/admin/reports/visit'
                size='small'
              >
                ดูรายงานเยี่ยมบ้าน
              </Button>
            }
          />
          {isLoadingVisits ? (
            <CardContent sx={{ pt: 0 }}>
              <Skeleton variant='rounded' height={280} />
            </CardContent>
          ) : recentVisitRows.length > 0 ? (
            <List disablePadding sx={{ pb: 2 }}>
              {recentVisitRows.map((row) => (
                <ListItem key={row.id} sx={{ px: 6, gap: 4 }}>
                  <ListItemText primary={row.teacherName} secondary={row.classroomName} />
                  <ListItemText
                    primary={`${formatCount(row.recordedStudentCount)} จาก ${formatCount(row.studentCount)} คน`}
                    secondary={formatDisplayDate(getAdminVisitRecordedAt(row))}
                    sx={{ flex: '0 0 auto', textAlign: 'right' }}
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <CardContent sx={{ pt: 0 }}>
              <Typography variant='body2'>
                {visitErrorMessage ? 'โหลดข้อมูลไม่สำเร็จ' : 'ยังไม่มีบันทึกเยี่ยมบ้านในปีการศึกษานี้'}
              </Typography>
            </CardContent>
          )}
        </Card>
      </Grid>
    </Grid>
  );
};

export default AdminHomePage;
