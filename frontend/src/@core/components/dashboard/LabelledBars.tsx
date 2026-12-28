import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { ReactNode } from 'react';

export type LabelledBarTone = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';

export interface LabelledBarRow {
  id: string;
  label: string;
  value: number;
  color: LabelledBarTone;
  displayValue?: ReactNode;
}

interface LabelledBarsProps {
  rows: LabelledBarRow[];
  max?: number;
  id?: string;
}

const LabelledBars = ({ rows, max, id }: LabelledBarsProps) => {
  const limit = max ?? Math.max(...rows.map((row) => row.value), 0);

  return (
    <Stack component='ul' id={id} sx={{ listStyle: 'none', m: 0, p: 0, gap: 2.5 }}>
      {rows.map((row) => (
        <Box
          component='li'
          key={row.id}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 6rem) minmax(0, 1fr) auto',
            alignItems: 'center',
            columnGap: 3,
          }}
        >
          <Typography component='span' variant='body2'>
            {row.label}
          </Typography>
          <LinearProgress
            variant='determinate'
            color={row.color}
            value={limit > 0 ? (row.value / limit) * 100 : 0}
            aria-label={row.label}
            sx={{
              height: 6,
              borderRadius: SHAPE_TOKENS.full,
              '&&&': { backgroundColor: 'action.hover' },
              '& .MuiLinearProgress-bar': { borderRadius: SHAPE_TOKENS.full },
            }}
          />
          <Typography
            component='span'
            variant='caption'
            sx={{ color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}
          >
            {row.displayValue ?? row.value.toLocaleString('th-TH')}
          </Typography>
        </Box>
      ))}
    </Stack>
  );
};

export default LabelledBars;
