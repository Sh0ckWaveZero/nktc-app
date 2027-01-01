import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { getStatusLabel, isActiveStatus } from '../settings.utils';

const StatusCell = ({ status }: { status?: string | null }) => (
  <StatusBadge tone={isActiveStatus(status) ? 'success' : 'neutral'} label={getStatusLabel(status)} />
);

export default StatusCell;
