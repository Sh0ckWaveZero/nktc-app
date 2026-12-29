'use client';

import { alpha, useTheme } from '@mui/material/styles';
import { Box, Paper, Typography } from '@mui/material';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { DailyChartDatum } from '@/hooks/queries/useStatistics';

import { formatChartDate, formatThaiShortDate } from '../statistics-format.utils';
import { FOLLOW_UP_BELOW_RATE } from '../statistics-page.utils';

interface DailyAttendanceChartProps {
  dailyData: DailyChartDatum[];
  height: number | `${number}%`;
}

const DailyAttendanceChart = ({ dailyData, height }: DailyAttendanceChartProps) => {
  const theme = useTheme();
  const color = theme.palette.primary.main;
  const axisTick = { fontSize: 12, fill: theme.palette.text.secondary };
  const chartData = dailyData.map((day) => ({
    ...day,
    label: formatChartDate(day.date),
  }));

  return (
    <Box role='img' aria-label='อัตราการเข้าแถวรายวัน' sx={{ width: '100%', height, minWidth: 0 }}>
      <ResponsiveContainer width='100%' height='100%' minWidth={0}>
        <AreaChart data={chartData} margin={{ top: 12, right: 12, left: -20, bottom: 6 }}>
          <CartesianGrid stroke={theme.palette.divider} vertical={false} />
          <XAxis dataKey='label' tickLine={false} axisLine={false} tick={axisTick} tickMargin={8} minTickGap={24} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={axisTick}
            domain={[0, 100]}
            tickFormatter={(value: number) => `${value}%`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) {
                return null;
              }

              const row = payload[0]?.payload as DailyChartDatum | undefined;

              if (!row) {
                return null;
              }

              return (
                <Paper elevation={6} sx={{ px: 3, py: 2 }}>
                  <Typography sx={{ fontWeight: 500 }}>{formatThaiShortDate(row.date)}</Typography>
                  <Typography variant='body2'>อัตราเข้าแถว {row.attendanceRate.toFixed(2)}%</Typography>
                  <Typography variant='body2'>เช็คชื่อรวม {row.checkedRecords.toLocaleString()} รายการ</Typography>
                </Paper>
              );
            }}
          />
          <ReferenceLine y={FOLLOW_UP_BELOW_RATE} stroke={theme.palette.text.secondary} strokeDasharray='4 4' />
          <Area
            type='linear'
            dataKey='attendanceRate'
            stroke={color}
            strokeWidth={2}
            fill={alpha(color, 0.12)}
            dot={chartData.length === 1 ? { r: 4, fill: color } : false}
            activeDot={{ r: 4, fill: color, stroke: theme.palette.background.paper, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default DailyAttendanceChart;
