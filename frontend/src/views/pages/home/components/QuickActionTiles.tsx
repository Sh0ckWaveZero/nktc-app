'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';
import { ChevronRight } from '@/@core/components/icon/lucide';
import CustomAvatar from '@/@core/components/mui/avatar';
import type { ReactNode } from 'react';

interface QuickAction {
  id: string;
  title: string;
  path: string;
  icon: ReactNode;
}

interface QuickActionTilesProps {
  actions: QuickAction[];
}

const QuickActionTiles = ({ actions }: QuickActionTilesProps) => (
  <Box
    component='nav'
    aria-label='เมนูลัด'
    sx={{
      display: 'grid',
      gap: { xs: 3, md: 4 },
      gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
    }}
  >
    {actions.map((action) => (
      <Card key={action.id}>
        <CardActionArea
          id={`admin-home-quick-action-${action.id}`}
          component={NextLink}
          href={action.path}
          sx={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            gap: 3,
            p: 4,
          }}
        >
          <CustomAvatar aria-hidden skin='light' variant='rounded' color='primary' sx={{ width: 40, height: 40 }}>
            {action.icon}
          </CustomAvatar>
          <Typography variant='body1' sx={{ fontWeight: 500, lineHeight: 1.4, flex: '1 1 0', minWidth: 0 }}>
            {action.title}
          </Typography>
          <ChevronRight fontSize='small' sx={{ color: 'text.secondary' }} />
        </CardActionArea>
      </Card>
    ))}
  </Box>
);

export default QuickActionTiles;
