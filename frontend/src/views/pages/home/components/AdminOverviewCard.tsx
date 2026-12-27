'use client';

import StatItem from '@/@core/components/stat-item';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { DailyBreakdownDatum, TermStatisticsResponse } from '@/hooks/queries/useStatistics';
import { formatCount, formatDisplayDate, getDailyHighlights } from '../admin-home.utils';
import { AccountGroup, BriefcaseOutline, CalendarRemoveOutline, CheckCircleOutline, ClockOutline, CloseCircleOutline, HomeHeart, HumanMaleBoard, AccountClock } from '@/@core/components/icon/lucide';

const DailyHighlights = ({ dailyBreakdown }: { dailyBreakdown: DailyBreakdownDatum[] }) => {
  const { bestDay, worstDay } = getDailyHighlights(dailyBreakdown);

  if (!bestDay || !worstDay) {
    return null;
  }

  return (
    <Grid size={12}>
      <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 5, rowGap: 1 }}>
        <Typography variant='body2'>
          เข้าแถวมากที่สุด {formatDisplayDate(bestDay.date)} ({bestDay.attendanceRate.toFixed(2)}%)
        </Typography>
        <Typography variant='body2'>
          เข้าแถวน้อยที่สุด {formatDisplayDate(worstDay.date)} ({worstDay.attendanceRate.toFixed(2)}%)
        </Typography>
      </Stack>
    </Grid>
  );
};

interface AdminOverviewCardProps {
  statistics?: TermStatisticsResponse;
  /** null while loading or after a failed request. */
  visitTeacherCount: number | null;
}

const AdminOverviewCard = ({ statistics, visitTeacherCount }: AdminOverviewCardProps) => {
  const checkInStats = statistics?.studentCheckInStats;
  const teacherStats = statistics?.teacherUsageStats;
  const attendanceTotals = [
    { label: 'มา', value: checkInStats?.totals.present, color: 'success', icon: <CheckCircleOutline /> },
    { label: 'สาย', value: checkInStats?.totals.late, color: 'warning', icon: <ClockOutline /> },
    { label: 'ลา', value: checkInStats?.totals.leave, color: 'info', icon: <CalendarRemoveOutline /> },
    { label: 'ขาด', value: checkInStats?.totals.absent, color: 'error', icon: <CloseCircleOutline /> },
    { label: 'ฝึกงาน', value: checkInStats?.totals.internship, color: 'secondary', icon: <BriefcaseOutline /> },
  ] as const;

  return (
    <Grid container spacing={{ xs: 4, md: 6 }} id='admin-home-overview'>
      <Grid size={{ xs: 12, lg: 5 }}>
        <Card id='admin-home-attendance-card' sx={{ position: 'relative', height: '100%' }}>
          <CardContent sx={{ pr: { xs: 36, sm: 48 } }}>
            <Typography component='h2' variant='h6'>
              เข้าแถวเฉลี่ย
            </Typography>
            <Typography component='p' variant='h3' sx={{ my: 2, color: 'primary.main', fontWeight: 600 }}>
              {checkInStats ? `${checkInStats.averageAttendanceRate.toFixed(2)}%` : '-'}
            </Typography>
            {checkInStats && (
              <Typography variant='body2'>จาก {formatCount(checkInStats.totalCheckInDays)} วันที่มีการเช็คชื่อ</Typography>
            )}
          </CardContent>
          <Box
            component='img'
            src='/images/pages/pose-m-1.png'
            alt=''
            sx={{ position: 'absolute', right: { xs: 12, sm: 28 }, bottom: 0, height: { xs: 124, sm: 148 } }}
          />
        </Card>
      </Grid>
      <Grid size={{ xs: 12, lg: 7 }}>
        <Card id='admin-home-overview-card' sx={{ height: '100%' }}>
          <CardContent
            sx={{
              display: 'grid',
              alignContent: 'center',
              height: '100%',
              gap: 5,
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
            }}
          >
            <StatItem
              label='นักเรียนทั้งหมด'
              value={`${formatCount(statistics?.summary.scope.totalStudents)} คน`}
              icon={<AccountGroup />}
              color='primary'
            />
            <StatItem
              label='ครูที่เช็คชื่อ'
              value={`${formatCount(teacherStats?.activeTeachers)} จาก ${formatCount(teacherStats?.totalTeachers)} คน`}
              icon={<HumanMaleBoard />}
              color='success'
            />
            <StatItem
              label='ครูที่ยังไม่เช็คชื่อ'
              value={`${formatCount(teacherStats?.inactiveTeachers)} คน`}
              icon={<AccountClock />}
              color='warning'
            />
            <StatItem
              label='ครูที่บันทึกเยี่ยมบ้าน'
              value={visitTeacherCount === null ? '-' : `${formatCount(visitTeacherCount)} คน`}
              icon={<HomeHeart />}
              color='info'
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid size={12}>
        <Card id='admin-home-attendance-totals-card'>
          <CardContent>
            <Grid container spacing={5}>
              <Grid size={12}>
                <Typography component='h2' variant='h6'>
                  ยอดเช็คชื่อหน้าเสาธง
                </Typography>
              </Grid>
              {attendanceTotals.map(({ value, ...item }) => (
                <Grid key={item.label} size={{ xs: 6, sm: 4, md: 'grow' }}>
                  <StatItem {...item} value={formatCount(value)} />
                </Grid>
              ))}
              <DailyHighlights dailyBreakdown={statistics?.dailyBreakdown ?? []} />
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default AdminOverviewCard;
