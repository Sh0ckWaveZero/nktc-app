'use client';

import { useTheme } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';

import SharePieChart from './SharePieChart';

interface AttendanceChartProps {
  studentsCheckedIn: number;
  studentsNotCheckedIn: number;
}

const AttendanceChart = ({ studentsCheckedIn, studentsNotCheckedIn }: AttendanceChartProps) => {
  const theme = useTheme();
  const data = [
    { name: 'มาเข้าแถว', value: studentsCheckedIn, color: theme.palette.success.main },
    { name: 'ขาด สาย ลา หรือฝึกงาน', value: studentsNotCheckedIn, color: theme.palette.secondary.main },
  ];

  return (
    <Box>
      <Typography variant='h6' component='h2' sx={{ mb: 2 }}>
        สัดส่วนการเข้าแถว
      </Typography>

      <SharePieChart data={data} unit='รายการ' />
    </Box>
  );
};

export default AttendanceChart;
