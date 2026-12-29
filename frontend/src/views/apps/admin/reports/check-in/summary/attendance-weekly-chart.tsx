'use client';

import { Box, Paper, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { parseISO } from 'date-fns';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import type { AttendanceSummary } from '@/types/apps/attendance-summary';
import { formatAttendanceRate } from '@/utils/attendance-summary';

type Week = AttendanceSummary['weekly'][number];

interface AttendanceWeeklyChartProps {
  weeks: Week[];
  height: number;
}

const WeekTooltip = ({ week }: { week: Week }) => (
  <Paper elevation={6} sx={{ px: 3, py: 2 }}>
    <Typography sx={{ fontWeight: 500 }}>สัปดาห์ที่ {week.week}</Typography>
    <Typography variant='body2'>
      {formatThaiDate(parseISO(week.startDate))} ถึง {formatThaiDate(parseISO(week.endDate))}
    </Typography>
    <Typography variant='body2'>
      {week.punctualityRate === null
        ? 'ยังไม่มีข้อมูล'
        : `มาตรงเวลา ${formatAttendanceRate(week.punctualityRate)} จาก ${week.recordedDays} วันที่เช็คชื่อ`}
    </Typography>
  </Paper>
);

const AttendanceWeeklyChart = ({ weeks, height }: AttendanceWeeklyChartProps) => {
  const theme = useTheme();
  const color = theme.palette.primary.main;
  const axisTick = { fontSize: 12, fill: theme.palette.text.secondary };

  return (
    <Box role='img' aria-label='กราฟอัตรามาตรงเวลารายสัปดาห์' sx={{ width: '100%', minWidth: 0, height }}>
      <ResponsiveContainer width='100%' height={height} minWidth={0}>
        <AreaChart data={weeks} margin={{ top: 12, right: 12, left: -20, bottom: 6 }}>
          <CartesianGrid stroke={theme.palette.divider} vertical={false} />
          <XAxis dataKey='week' tickLine={false} axisLine={false} tick={axisTick} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={axisTick}
            domain={[0, 100]}
            tickFormatter={(value: number) => `${value}%`}
          />
          <Tooltip
            content={({ active, payload }) => {
              const week = payload?.[0]?.payload as Week | undefined;
              return active && week ? <WeekTooltip week={week} /> : null;
            }}
          />
          <Area
            type='linear'
            dataKey='punctualityRate'
            stroke={color}
            strokeWidth={2}
            fill={alpha(color, 0.12)}
            connectNulls={false}
            dot={{ r: 3, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 4, fill: color, stroke: theme.palette.background.paper, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default AttendanceWeeklyChart;
