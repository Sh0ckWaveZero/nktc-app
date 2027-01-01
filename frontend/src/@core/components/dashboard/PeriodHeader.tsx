import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export interface PeriodColumn {
  label: string;
  value: ReactNode;
  caption?: ReactNode;
}

interface PeriodHeaderProps {
  columns: PeriodColumn[];
  id?: string;
}

const PeriodHeader = ({ columns, id }: PeriodHeaderProps) => (
  <Box
    id={id}
    sx={{
      display: 'grid',
      gap: { xs: 3, sm: 4 },
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${columns.length}, minmax(0, 1fr))` },
    }}
  >
    {columns.map((column) => (
      <Stack key={column.label} sx={{ gap: 0.5, minWidth: 0 }}>
        <Typography component='span' variant='subtitle2' sx={{ fontWeight: 500 }}>
          {column.label}
        </Typography>
        <Typography component='p' variant='h2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {column.value}
        </Typography>
        {column.caption && (
          <Typography component='p' variant='caption'>
            {column.caption}
          </Typography>
        )}
      </Stack>
    ))}
  </Box>
);

export default PeriodHeader;
