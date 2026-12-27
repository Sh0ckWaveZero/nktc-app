import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

import { getStatusLabel, isActiveStatus } from '../settings.utils';

const StatusCell = ({ status }: { status?: string | null }) =>
  isActiveStatus(status) ? (
    <Typography variant='body2'>{getStatusLabel(status)}</Typography>
  ) : (
    <Chip size='small' variant='outlined' label={getStatusLabel(status)} />
  );

export default StatusCell;
