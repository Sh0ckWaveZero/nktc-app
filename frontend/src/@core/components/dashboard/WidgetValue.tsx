import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface WidgetValueProps {
  value: ReactNode;
  unit?: string;
  caption?: ReactNode;
  size?: 'md' | 'lg';
}

const WidgetValue = ({ value, unit, caption, size = 'lg' }: WidgetValueProps) => (
  <Stack sx={{ gap: 0.5 }}>
    <Stack direction='row' useFlexGap sx={{ alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1 }}>
      <Typography component='p' variant={size === 'lg' ? 'metric' : 'h3'}>
        {value}
      </Typography>
      {unit && (
        <Typography component='span' variant='h6' sx={{ color: 'text.secondary' }}>
          {unit}
        </Typography>
      )}
    </Stack>
    {caption && (
      <Typography component='p' variant='caption' sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {caption}
      </Typography>
    )}
  </Stack>
);

export default WidgetValue;
