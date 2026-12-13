'use client';

import Card from '@mui/material/Card';
import { alpha, styled } from '@mui/material/styles';

const AppListCard = styled(Card)(({ theme }) => ({
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  overflow: 'hidden',
  border: `1px solid ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.08)}`,
  boxShadow: 'none',
  background:
    theme.palette.mode === 'dark'
      ? `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.background.paper, 0.98)} 32%)`
      : `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${theme.palette.background.paper} 32%)`,
}));

export default AppListCard;
