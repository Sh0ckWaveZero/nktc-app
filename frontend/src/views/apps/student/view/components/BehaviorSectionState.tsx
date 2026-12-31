'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { AlertCircleOutline } from '@/@core/components/icon/lucide';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { ReactNode } from 'react';

type SoftTone = 'success' | 'error' | 'neutral';

interface BehaviorListSkeletonProps {
  ariaLabel: string;
}

export const BehaviorListSkeleton = ({ ariaLabel }: BehaviorListSkeletonProps) => (
  <Stack role='status' aria-busy='true' aria-label={ariaLabel} spacing={3}>
    {Array.from({ length: 3 }).map((_, index) => (
      <Stack key={index} direction='row' spacing={3} sx={{ alignItems: 'center' }}>
        <Skeleton variant='rounded' width={56} height={56} sx={{ flexShrink: 0 }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Skeleton variant='text' width='65%' height={24} />
          <Skeleton variant='text' width='35%' height={18} />
        </Box>
        <Skeleton variant='rounded' width={88} height={24} sx={{ borderRadius: SHAPE_TOKENS.full, flexShrink: 0 }} />
      </Stack>
    ))}
  </Stack>
);

interface BehaviorEmptyStateProps {
  icon: ReactNode;
  tone: SoftTone;
  message: string;
}

export const BehaviorEmptyState = ({ icon, tone, message }: BehaviorEmptyStateProps) => (
  <Stack sx={{ py: 6, alignItems: 'center', textAlign: 'center', gap: 1.5 }}>
    <Box
      aria-hidden='true'
      sx={(theme) => ({
        width: 48,
        height: 48,
        borderRadius: SHAPE_TOKENS.circle,
        display: 'grid',
        placeItems: 'center',
        backgroundColor: DESIGN_COLORS.softStatus[tone].light[0],
        color: DESIGN_COLORS.softStatus[tone].light[1],
        ...theme.applyStyles('dark', {
          backgroundColor: DESIGN_COLORS.softStatus[tone].dark[0],
          color: DESIGN_COLORS.softStatus[tone].dark[1],
        }),
      })}
    >
      {icon}
    </Box>
    <Typography variant='body2' sx={{ fontWeight: 500 }}>
      {message}
    </Typography>
  </Stack>
);

interface BehaviorErrorStateProps {
  message: string;
}

export const BehaviorErrorState = ({ message }: BehaviorErrorStateProps) => (
  <Stack sx={{ py: 6, alignItems: 'center', textAlign: 'center', gap: 1.5 }}>
    <Box
      aria-hidden='true'
      sx={(theme) => ({
        width: 44,
        height: 44,
        borderRadius: SHAPE_TOKENS.circle,
        display: 'grid',
        placeItems: 'center',
        backgroundColor: DESIGN_COLORS.softStatus.error.light[0],
        color: DESIGN_COLORS.softStatus.error.light[1],
        ...theme.applyStyles('dark', {
          backgroundColor: DESIGN_COLORS.softStatus.error.dark[0],
          color: DESIGN_COLORS.softStatus.error.dark[1],
        }),
      })}
    >
      <AlertCircleOutline fontSize={22} />
    </Box>
    <Typography variant='body2' sx={{ color: 'error.text', fontWeight: 500 }}>
      {message}
    </Typography>
  </Stack>
);
