import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { formatThaiDate, formatThaiTime } from '../settings.utils';

const UpdatedAtCell = ({ value }: { value?: string }) => (
  <Box sx={{ py: 0.5 }}>
    <Typography variant='body2' color='text.secondary'>
      {value ? formatThaiDate(value) : '-'}
    </Typography>
    {value ? (
      <Typography variant='caption' color='text.secondary'>
        {formatThaiTime(value)}
      </Typography>
    ) : null}
  </Box>
);

export default UpdatedAtCell;
