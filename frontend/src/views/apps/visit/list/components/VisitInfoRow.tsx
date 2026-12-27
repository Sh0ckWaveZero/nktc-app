import { memo, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const VisitInfoRow = memo(({ label, value }: { label: string; value: ReactNode }) => (
  <Box sx={{ mb: 1, '&:last-of-type': { mb: 0 } }}>
    <Typography variant='caption' sx={{ display: 'block' }}>
      {label}
    </Typography>
    <Typography variant='body2' sx={{ color: 'text.primary', wordBreak: 'break-word' }}>
      {value ?? '-'}
    </Typography>
  </Box>
));

VisitInfoRow.displayName = 'VisitInfoRow';

export default VisitInfoRow;
