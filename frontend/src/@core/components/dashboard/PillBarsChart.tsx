'use client';

import { useTheme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

export interface PillBarDatum {
  label: string;
  title: string;
  value: number;
}

interface PillBarsChartProps {
  data: PillBarDatum[];
  formatValue: (value: number) => string;
  height?: number | `${number}%`;
  'aria-label': string;
}

const PillBarsChart = ({ data, formatValue, height = 256, 'aria-label': ariaLabel }: PillBarsChartProps) => {
  const theme = useTheme();

  return (
    <Box role='img' aria-label={ariaLabel} sx={{ width: '100%', height, minWidth: 0 }}>
      <ResponsiveContainer width='100%' height='100%' minWidth={0}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }} barCategoryGap='22%'>
          <XAxis
            dataKey='label'
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={16}
            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
          />
          <Tooltip
            cursor={{ fill: theme.palette.action.hover }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) {
                return null;
              }

              const row = payload[0]?.payload as PillBarDatum | undefined;

              if (!row) {
                return null;
              }

              return (
                <Paper elevation={6} sx={{ px: 3, py: 2 }}>
                  <Typography sx={{ fontWeight: 500 }}>{row.title}</Typography>
                  <Typography variant='body2'>{formatValue(row.value)}</Typography>
                </Paper>
              );
            }}
          />
          <Bar dataKey='value' radius={[11, 11, 11, 11]} maxBarSize={22} isAnimationActive={false}>
            {data.map((datum, index) => (
              <Cell
                key={datum.label}
                fill={
                  index === data.length - 1
                    ? theme.palette.primary.main
                    : alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.4 : 0.28)
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default PillBarsChart;
