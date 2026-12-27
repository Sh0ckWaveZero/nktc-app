'use client';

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

interface CheckedAttendanceProps {
  checkIn: AggregatedCheckInReport;
  studentCount: number;
}

const CheckedAttendance = ({ checkIn, studentCount }: CheckedAttendanceProps) => {
  const attendanceRate = getAttendanceRate(checkIn);
  const uncheckedCount = studentCount - checkIn.totalChecked;
  const attendanceFacts = [
    { label: 'มา', count: checkIn.present.length, color: 'success.main' },
    { label: 'สาย', count: checkIn.late.length, color: 'warning.main' },
    { label: 'ลา', count: checkIn.leave.length, color: 'info.main' },
    { label: 'ขาด', count: checkIn.absent.length, color: 'error.main' },
    ...(checkIn.internship.length > 0
      ? [{ label: 'ฝึกงาน', count: checkIn.internship.length, color: 'text.disabled' }]
      : []),
  ];

  return (
    <>
      {attendanceRate !== null && (
        <Typography variant='h4' component='p'>
          มาเรียน {attendanceRate}%
        </Typography>
      )}
      <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1 }}>
        {attendanceFacts.map((fact) => (
          <Stack key={fact.label} direction='row' sx={{ alignItems: 'center', gap: 1.5 }}>
            <Box aria-hidden sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: fact.color }} />
            <Typography variant='body2'>
              {fact.label} {fact.count}
            </Typography>
          </Stack>
        ))}
      </Stack>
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
  const isCheckedToday = checkIn.totalChecked > 0;

  return (
    <Card id='teacher-home-check-in-card' sx={{ height: '100%' }}>
      <CardContent sx={cardColumnSx}>
        <Stack
          direction='row'
          useFlexGap
          sx={{ width: '100%', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 4 }}
        >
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

        <Button
          id='teacher-home-check-in-button'
          component={NextLink}
          href='/apps/reports/check-in'
          variant='contained'
          sx={{ mt: 'auto' }}
        >
          {isCheckedToday ? 'ดูการเช็คชื่อวันนี้' : 'เช็คชื่อหน้าเสาธง'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default TodayCheckInCard;
