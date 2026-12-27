'use client';

import { alpha, useTheme } from '@mui/material/styles';
import { Box, Paper, Typography } from '@mui/material';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { DailyChartDatum } from '@/hooks/queries/useStatistics';

const MARK_SIZE = 7;
const MAX_POINTS_WITH_MARKS = 31;

const formatChartDate = (dateInput: string): string => {
  const date = new Date(dateInput);

  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
  }).format(date);
};

interface DailyAttendanceChartProps {
  dailyData: DailyChartDatum[];
}

const DailyAttendanceChart = ({ dailyData }: DailyAttendanceChartProps) => {
  const theme = useTheme();
  const color = theme.palette.primary.main;
  const axisTick = { fontSize: 12, fill: theme.palette.text.secondary };
  const chartData = dailyData.map((day) => ({
    ...day,
    label: formatChartDate(day.date),
  }));

  const renderSquareMark = ({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) => (
    <rect
      key={`attendance-mark-${index}`}
      x={(cx ?? 0) - MARK_SIZE / 2}
      y={(cy ?? 0) - MARK_SIZE / 2}
      width={MARK_SIZE}
      height={MARK_SIZE}
      fill={color}
    />
  );

  return (
    <Box>
      <Typography variant='h6' sx={{ mb: 2.5 }}>
        อัตราการเข้าแถวรายวัน
      </Typography>

      <Box sx={{ width: '100%', minWidth: 0 }}>
        <ResponsiveContainer width='100%' height={320} minWidth={0}>
          <AreaChart data={chartData} margin={{ top: 12, right: 12, left: -20, bottom: 6 }}>
            <CartesianGrid stroke={theme.palette.divider} vertical={false} />
            <XAxis dataKey='label' tickLine={false} axisLine={false} tick={axisTick} />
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
                    <Typography sx={{ fontWeight: 500 }}>{formatChartDate(row.date)}</Typography>
                    <Typography variant='body2'>อัตราเข้าแถว {row.attendanceRate.toFixed(2)}%</Typography>
                    <Typography variant='body2'>เช็คชื่อรวม {row.checkedRecords.toLocaleString()} รายการ</Typography>
                  </Paper>
                );
              }}
            />
            <Area
              type='linear'
              dataKey='attendanceRate'
              stroke={color}
              strokeWidth={2}
              fill={alpha(color, 0.12)}
              dot={chartData.length <= MAX_POINTS_WITH_MARKS ? renderSquareMark : false}
              activeDot={renderSquareMark}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export default DailyAttendanceChart;
