'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import type { DailyBreakdownDatum, TermStatisticsResponse } from '@/hooks/queries/useStatistics';

import { formatCount, formatDisplayDate, getDailyHighlights } from '../admin-home.utils';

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
    { label: 'มา', value: checkInStats?.totals.present, color: 'success.main' },
    { label: 'สาย', value: checkInStats?.totals.late, color: 'warning.main' },
    { label: 'ลา', value: checkInStats?.totals.leave, color: 'info.main' },
    { label: 'ขาด', value: checkInStats?.totals.absent, color: 'error.main' },
    { label: 'ฝึกงาน', value: checkInStats?.totals.internship, color: 'text.disabled' },
  ];

  return (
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
            value={`${formatCount(teacherStats?.activeTeachers)} จาก ${formatCount(teacherStats?.totalTeachers)} คน`}
            detail={teacherStats && `ยังไม่เช็คชื่อ ${formatCount(teacherStats.inactiveTeachers)} คน`}
          />
          <Stat
            label='ครูที่บันทึกเยี่ยมบ้าน'
            value={visitTeacherCount === null ? '-' : `${formatCount(visitTeacherCount)} คน`}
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
          <DailyHighlights dailyBreakdown={statistics?.dailyBreakdown ?? []} />
        </Grid>
      </CardContent>
    </Card>
  );
};

export default AdminOverviewCard;
