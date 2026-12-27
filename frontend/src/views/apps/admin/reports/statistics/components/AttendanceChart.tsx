'use client';

import { useTheme } from '@mui/material/styles';
import { Box, Paper, Typography } from '@mui/material';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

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
      <Typography variant='h6' sx={{ mb: 2 }}>
        สัดส่วนการเข้าแถว
      </Typography>

      <Box sx={{ width: '100%', minWidth: 0 }}>
        <ResponsiveContainer width='100%' height={280} minWidth={0}>
          <PieChart>
            <Pie data={data} dataKey='value' nameKey='name' innerRadius='58%' outerRadius='82%' stroke='none'>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) {
                  return null;
                }

                const row = payload[0]?.payload as { name: string; value: number } | undefined;

                if (!row) {
                  return null;
                }

                return (
                  <Paper elevation={6} sx={{ px: 3, py: 2 }}>
                    <Typography sx={{ fontWeight: 500 }}>{row.name}</Typography>
                    <Typography variant='body2'>{row.value.toLocaleString()} รายการ</Typography>
                  </Paper>
                );
              }}
            />
            <Legend
              verticalAlign='bottom'
              iconType='square'
              formatter={(name: string) => (
                <Box component='span' sx={{ color: 'text.primary' }}>
                  {name} {data.find((item) => item.name === name)?.value.toLocaleString()} รายการ
                </Box>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export default AttendanceChart;
