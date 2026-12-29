'use client';

import { useMay } from '@/hooks/useMay';
import type { ComponentProps } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import type { AggregatedCheckInReport } from '@/hooks/queries/useCheckIn';
import { getAttendanceRate } from '../teacher-home.utils';
import { cardColumnSx } from './card-column-sx';
import StatItem from '@/@core/components/stat-item';
import { Check, ClockOutline, Close, EmailOutline, Briefcase } from '@/@core/components/icon/lucide';

type AttendanceFact = ComponentProps<typeof StatItem>;

interface CheckedAttendanceProps {
  checkIn: AggregatedCheckInReport;
  studentCount: number;
}

const CheckedAttendance = ({ checkIn, studentCount }: CheckedAttendanceProps) => {
  const attendanceRate = getAttendanceRate(checkIn);
  const uncheckedCount = studentCount - checkIn.totalChecked;
  const attendanceFacts: AttendanceFact[] = [
    { label: 'มา', value: checkIn.present.length, icon: <Check />, color: 'success' },
    { label: 'สาย', value: checkIn.late.length, icon: <ClockOutline />, color: 'warning' },
    { label: 'ลา', value: checkIn.leave.length, icon: <EmailOutline />, color: 'info' },
    { label: 'ขาด', value: checkIn.absent.length, icon: <Close />, color: 'error' },
  ];
  if (checkIn.internship.length > 0) {
    attendanceFacts.push({
      label: 'ฝึกงาน',
      value: checkIn.internship.length,
      icon: <Briefcase />,
      color: 'secondary',
    });
  }

  return (
    <>
      {attendanceRate !== null && (
        <Typography variant='h5' component='p'>
          มาเรียน{' '}
          <Typography component='span' variant='h3' sx={{ color: 'primary.main', fontWeight: 600 }}>
            {attendanceRate}%
          </Typography>
        </Typography>
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, auto)', sm: 'repeat(3, auto)' },
          columnGap: 7,
          rowGap: 4,
        }}
      >
        {attendanceFacts.map((fact) => (
          <StatItem key={fact.label} {...fact} />
        ))}
      </Box>
      {uncheckedCount > 0 && <Typography variant='body2'>ยังไม่ได้เช็คชื่ออีก {uncheckedCount} คน</Typography>}
    </>
  );
};

interface TodayCheckInCardProps {
  /** YYYY-MM-DD */
  today: string;
  checkIn: AggregatedCheckInReport;
  studentCount: number;
  isError: boolean;
}

const TodayCheckInCard = ({ today, checkIn, studentCount, isError }: TodayCheckInCardProps) => {
  const mayCheckIn = useMay('attendance.create');
  const isCheckedToday = checkIn.totalChecked > 0;

  return (
    <Card id='teacher-home-check-in-card' sx={{ height: '100%' }}>
      <CardContent sx={cardColumnSx}>
        <Stack>
          <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500 }}>
            เช็คชื่อหน้าเสาธงวันนี้
          </Typography>
          <Typography variant='body2'>{formatThaiDate(new Date(`${today}T00:00:00`))}</Typography>
        </Stack>

        {isError && <Typography variant='body2'>โหลดข้อมูลไม่สำเร็จ</Typography>}

        {!isError && !isCheckedToday && (
          <Typography variant='h5' component='p'>
            ยังไม่ได้เช็คชื่อ
          </Typography>
        )}

        {!isError && isCheckedToday && <CheckedAttendance checkIn={checkIn} studentCount={studentCount} />}

        {mayCheckIn && (
          <Button
            id='teacher-home-check-in-button'
            component={NextLink}
            href='/apps/reports/check-in'
            variant='contained'
            sx={{ mt: 'auto' }}
          >
            {isCheckedToday ? 'ดูการเช็คชื่อวันนี้' : 'เช็คชื่อหน้าเสาธง'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default TodayCheckInCard;
