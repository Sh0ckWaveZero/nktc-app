'use client';

import type { ReactNode } from 'react';

import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import CustomAvatar from '@/@core/components/mui/avatar';
import type { ThemeColor } from '@/@core/layouts/types';

interface StatItemProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  color: ThemeColor;
  isLoading?: boolean;
}

const StatItem = ({ label, value, icon, color, isLoading = false }: StatItemProps) => (
  <Stack direction='row' sx={{ alignItems: 'center', gap: 3 }}>
    <CustomAvatar aria-hidden variant='rounded' color={color} sx={{ width: 44, height: 44, boxShadow: 3 }}>
      {icon}
    </CustomAvatar>
    <Stack>
      <Typography variant='body2'>{label}</Typography>
      <Typography variant='h6' component='p' sx={{ lineHeight: 1.3, fontVariantNumeric: 'tabular-nums' }}>
        {isLoading ? <Skeleton width={48} /> : typeof value === 'number' ? value.toLocaleString('th-TH') : value}
      </Typography>
    </Stack>
  </Stack>
);

export default StatItem;
