'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AlertCircle, FlagOutline, Trophy } from '@/@core/components/icon/lucide';
import CustomAvatar from '@/@core/components/mui/avatar';
import type { RecordAction } from '../teacher-home-shortcuts';

const LOOKS = {
  activity: { icon: <FlagOutline />, color: 'primary' },
  goodness: { icon: <Trophy />, color: 'success' },
  badness: { icon: <AlertCircle />, color: 'error' },
} as const;

interface RecordActionsProps {
  actions: RecordAction[];
}

const RecordActions = ({ actions }: RecordActionsProps) => (
  <Box
    component='nav'
    aria-label='บันทึกข้อมูลนักเรียน'
    sx={{
      display: 'grid',
      gap: { xs: 3, md: 4 },
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `repeat(${actions.length}, minmax(0, 1fr))` },
    }}
  >
    {actions.map((action) => (
      <Card key={action.id} id={`teacher-home-record-${action.id}-card`} sx={{ p: 4 }}>
        <Stack spacing={3} sx={{ height: '100%', justifyContent: 'space-between' }}>
          <Stack direction='row' spacing={3} sx={{ alignItems: 'center' }}>
            <CustomAvatar
              aria-hidden
              skin='light'
              variant='rounded'
              color={LOOKS[action.id].color}
              sx={{ width: 40, height: 40 }}
            >
              {LOOKS[action.id].icon}
            </CustomAvatar>
            <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500 }}>
              {action.title}
            </Typography>
          </Stack>
          <Stack direction='row' spacing={2}>
            {action.links.map((link) => (
              <Button
                key={link.id}
                id={`teacher-home-shortcut-${link.id}`}
                component={NextLink}
                href={link.path}
                variant='outlined'
                aria-label={`${action.title} ${link.label}`}
                sx={{ flex: 1, minHeight: 44 }}
              >
                {link.label}
              </Button>
            ))}
          </Stack>
        </Stack>
      </Card>
    ))}
  </Box>
);

export default RecordActions;
