'use client';

import { useTheme } from '@mui/material/styles';
import { Box, Tooltip as MuiTooltip, Typography } from '@mui/material';

import SharePieChart from './SharePieChart';

interface TeacherUsageChartProps {
  activeTeachers: number;
  inactiveTeachers: number;
}

const TeacherUsageChart = ({ activeTeachers, inactiveTeachers }: TeacherUsageChartProps) => {
  const theme = useTheme();
  const data = [
    { name: 'มีการใช้งาน', value: activeTeachers, color: theme.palette.primary.main },
    { name: 'ยังไม่ใช้งาน', value: inactiveTeachers, color: theme.palette.secondary.main },
  ];

  return (
    <Box>
      <MuiTooltip title='มีการใช้งาน คือเช็คชื่อหน้าเสาธงอย่างน้อย 1 ครั้งในช่วงวันที่เลือก'>
        <Typography
          id='teacher-usage-chart-title'
          tabIndex={0}
          variant='h6'
          component='h2'
          sx={{ mb: 2, width: 'fit-content' }}
        >
          การใช้งานของครู
        </Typography>
      </MuiTooltip>

      <SharePieChart data={data} unit='คน' />
    </Box>
  );
};

export default TeacherUsageChart;
