'use client';

import Chip from '@mui/material/Chip';
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { StudentBehaviorRow } from '../teacher-home.utils';
import CustomAvatar from '@/@core/components/mui/avatar';
import { ChevronRight } from '@/@core/components/icon/lucide';

interface StudentListCardProps {
  id: string;
  title: string;
  icon: ReactNode;
  color: 'success' | 'error';
  emptyText: string;
  rows: StudentBehaviorRow[];
}

const StudentListCard = ({ id, title, icon, color, emptyText, rows }: StudentListCardProps) => (
  <Card id={`teacher-home-${id}-card`} sx={{ height: '100%' }}>
    <CardHeader
      title={title}
      avatar={
        <CustomAvatar aria-hidden variant='rounded' skin='light' color={color}>
          {icon}
        </CustomAvatar>
      }
      sx={{ px: 6 }}
      slotProps={{ title: { variant: 'h6', component: 'h2' } }}
    />
    {rows.length === 0 ? (
      <CardContent sx={{ pt: 0 }}>
        <Typography variant='body2'>{emptyText}</Typography>
      </CardContent>
    ) : (
      <List disablePadding sx={{ pb: 2 }}>
        {rows.map((row) => (
          <ListItem key={row.id} disablePadding>
            <ListItemButton
              id={`teacher-home-${id}-${row.id}`}
              component={NextLink}
              href={`/apps/student/view/${row.id}`}
              sx={{ px: 6, gap: 3 }}
            >
              <ListItemText primary={row.name} secondary={row.studentId} />
              <Chip
                size='small'
                variant='outlined'
                color={color}
                label={`${row.count} ครั้ง`}
                sx={{ color: 'text.primary' }}
              />
              <ChevronRight fontSize='small' />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    )}
  </Card>
);

export default StudentListCard;
