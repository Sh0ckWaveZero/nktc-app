'use client';

import { Box, Paper, Typography } from '@mui/material';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface ShareDatum {
  name: string;
  value: number;
  color: string;
}

interface SharePieChartProps {
  data: ShareDatum[];
  unit: string;
}

const SharePieChart = ({ data, unit }: SharePieChartProps) => {
  return (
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

              const row = payload[0]?.payload as ShareDatum | undefined;

              if (!row) {
                return null;
              }

              return (
                <Paper elevation={6} sx={{ px: 3, py: 2 }}>
                  <Typography sx={{ fontWeight: 500 }}>{row.name}</Typography>
                  <Typography variant='body2'>
                    {row.value.toLocaleString()} {unit}
                  </Typography>
                </Paper>
              );
            }}
          />
          <Legend
            verticalAlign='bottom'
            iconType='square'
            formatter={(name: string) => (
              <Box component='span' sx={{ color: 'text.primary' }}>
                {name} {data.find((item) => item.name === name)?.value.toLocaleString()} {unit}
              </Box>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default SharePieChart;
