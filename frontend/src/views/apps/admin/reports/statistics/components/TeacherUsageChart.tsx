'use client';

import { useTheme } from '@mui/material/styles';
import { Box, Paper, Tooltip as MuiTooltip, Typography } from '@mui/material';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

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
        <Typography id='teacher-usage-chart-title' tabIndex={0} variant='h6' sx={{ mb: 2, width: 'fit-content' }}>
          การใช้งานของครู
        </Typography>
      </MuiTooltip>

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
                    <Typography variant='body2'>{row.value.toLocaleString()} คน</Typography>
                  </Paper>
                );
              }}
            />
            <Legend
              verticalAlign='bottom'
              iconType='square'
              formatter={(name: string) => (
                <Box component='span' sx={{ color: 'text.primary' }}>
                  {name} {data.find((item) => item.name === name)?.value.toLocaleString()} คน
                </Box>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export default TeacherUsageChart;
