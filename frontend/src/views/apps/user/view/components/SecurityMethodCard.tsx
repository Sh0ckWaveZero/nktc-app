import type { ReactNode } from 'react';
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import StatusBadge, { type StatusTone } from '@/@core/components/dashboard/StatusBadge';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface SecurityMethodCardProps {
  method: 'password' | 'mfa' | 'passkey';
  userId: string;
  icon?: ReactNode;
  iconTone?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
  title: string;
  description?: string;
  status?: string;
  statusTone?: StatusTone;
  isLoading: boolean;
  resetLabel: string;
  resetColor?: 'primary' | 'error' | 'inherit';
  resetIcon?: ReactNode;
  canReset: boolean;
  isResetDisabled: boolean;
  onReset: () => void;
}

/** แถวรายการความปลอดภัยแบบเรียบพร้อมไอคอน สถานะ และปุ่มดำเนินการด้านขวา */
const SecurityMethodCard = ({
  method,
  userId,
  icon,
  iconTone = 'neutral',
  title,
  description,
  status,
  statusTone = 'neutral',
  isLoading,
  resetLabel,
  resetColor = 'error',
  resetIcon,
  canReset,
  isResetDisabled,
  onReset,
}: SecurityMethodCardProps) => (
  <Box
    id={`user-security-${method}-card-${userId}`}
    sx={{
      display: 'flex',
      flexDirection: { xs: 'column', sm: 'row' },
      alignItems: { xs: 'stretch', sm: 'center' },
      justifyContent: 'space-between',
      gap: 3,
      px: { xs: 4, sm: 5 },
      py: 4,
    }}
  >
    <Stack direction='row' spacing={3} sx={{ alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
      {icon && (
        <Box
          aria-hidden='true'
          sx={(theme) => ({
            width: 36,
            height: 36,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: SHAPE_TOKENS.control,
            bgcolor:
              iconTone === 'neutral'
                ? theme.palette.action.hover
                : alpha(theme.palette[iconTone].main, theme.palette.mode === 'dark' ? 0.16 : 0.1),
            color: iconTone === 'neutral' ? theme.palette.text.secondary : theme.palette[iconTone].main,
            '& svg': { width: 18, height: 18 },
          })}
        >
          {icon}
        </Box>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction='row' spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
          <Typography component='h3' variant='subtitle2' sx={{ fontWeight: 600, color: 'text.primary' }}>
            {title}
          </Typography>
          {isLoading ? (
            <Skeleton variant='rounded' width={88} height={20} sx={{ borderRadius: SHAPE_TOKENS.full }} />
          ) : (
            status && (
              <StatusBadge
                id={`user-security-${method}-status-${userId}`}
                compact
                tone={statusTone}
                label={status}
              />
            )
          )}
        </Stack>
        {description && (
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.75, lineHeight: 1.5 }}>
            {description}
          </Typography>
        )}
      </Box>
    </Stack>
    {canReset && (
      <Button
        id={`user-reset-${method}-btn-${userId}`}
        variant='outlined'
        color={resetColor}
        size='small'
        disabled={isResetDisabled}
        onClick={onReset}
        startIcon={resetIcon}
        sx={(theme) => ({
          flexShrink: 0,
          alignSelf: { xs: 'flex-end', sm: 'center' },
          whiteSpace: 'nowrap',
          minWidth: { sm: 132 },
          ...(resetColor === 'inherit' && {
            borderColor: theme.palette.divider,
            color: theme.palette.text.primary,
            '&:hover': {
              borderColor: theme.palette.text.secondary,
              bgcolor: theme.palette.action.hover,
            },
          }),
        })}
      >
        {resetLabel}
      </Button>
    )}
  </Box>
);

export default SecurityMethodCard;
