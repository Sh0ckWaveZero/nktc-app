import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { TYPE_SCALE } from '@/@core/theme/tokens';

/** One line of a `dl`: the label on the left, the value beside it. */
const VisitInfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: '104px minmax(0, 1fr)',
      gap: 3,
      py: 2,
      borderTop: 1,
      borderColor: 'divider',
      fontSize: TYPE_SCALE.body.size,
    }}
  >
    <Box component='dt' sx={{ color: 'text.secondary' }}>
      {label}
    </Box>
    <Box component='dd' sx={{ m: 0, color: 'text.primary', overflowWrap: 'anywhere' }}>
      {value}
    </Box>
  </Box>
);

export default VisitInfoRow;
