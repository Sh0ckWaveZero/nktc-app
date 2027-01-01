'use client';

import Card from '@mui/material/Card';
import { styled } from '@mui/material/styles';

const AppListCard = styled(Card)(({ theme }) => ({
  overflow: 'hidden',
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: 'none',
}));

export default AppListCard;
