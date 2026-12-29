import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import Icon from '@/@core/components/icon';

interface SecurityMethodCardProps {
  method: 'mfa' | 'passkey';
  userId: string;
  title: string;
  status: string;
  isLoading: boolean;
  resetLabel: string;
  canReset: boolean;
  isResetDisabled: boolean;
  onReset: () => void;
}

const SecurityMethodCard = ({
  method,
  userId,
  title,
  status,
  isLoading,
  resetLabel,
  canReset,
  isResetDisabled,
  onReset,
}: SecurityMethodCardProps) => (
  <Card id={`user-security-${method}-card-${userId}`} sx={{ mb: 6 }}>
    <CardContent
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
    >
      <Box>
        <Typography variant='h6'>{title}</Typography>
        <Typography id={`user-security-${method}-status-${userId}`} variant='body2'>
          {isLoading ? <Skeleton width={110} /> : status}
        </Typography>
      </Box>
      {canReset && (
        <Button
          id={`user-reset-${method}-btn-${userId}`}
          variant='outlined'
          color='error'
          size='small'
          disabled={isResetDisabled}
          onClick={onReset}
          startIcon={<Icon icon='mdi:lock-reset' />}
        >
          {resetLabel}
        </Button>
      )}
    </CardContent>
  </Card>
);

export default SecurityMethodCard;
