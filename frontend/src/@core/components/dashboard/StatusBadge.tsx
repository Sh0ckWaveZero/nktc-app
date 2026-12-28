'use client';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import useBgColor from '@/@core/hooks/useBgColor';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { ReactNode } from 'react';
import type { UseBgColorType } from '@/@core/hooks/useBgColor';

export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface StatusBadgeProps {
  tone: StatusTone;
  label: ReactNode;
  id?: string;
}

const StatusBadge = ({ tone, label, id }: StatusBadgeProps) => {
  const bgColors: UseBgColorType = useBgColor();
  const isNeutral = tone === 'neutral';

  return (
    <Chip
      size='small'
      id={id}
      label={
        <>
          <Box
            component='span'
            aria-hidden
            sx={{ width: 6, height: 6, borderRadius: SHAPE_TOKENS.circle, bgcolor: isNeutral ? 'text.disabled' : `${tone}.main` }}
          />
          {label}
        </>
      }
      sx={{
        border: 0,
        '&&&': {
          backgroundColor: isNeutral ? 'action.hover' : bgColors[`${tone}Light`].backgroundColor,
          color: isNeutral ? 'text.secondary' : bgColors[`${tone}Light`].color,
        },
        fontWeight: FONT_WEIGHTS.medium,
        '& .MuiChip-label': {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
        },
      }}
    />
  );
};

export default StatusBadge;
