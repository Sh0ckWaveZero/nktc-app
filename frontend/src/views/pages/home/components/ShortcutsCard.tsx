'use client';

import NextLink from 'next/link';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { ShortcutGroup } from '../teacher-home-shortcuts';
import { ChevronRight } from '@/@core/components/icon/lucide';

interface ShortcutsCardProps {
  groups: ShortcutGroup[];
}

const ShortcutsCard = ({ groups }: ShortcutsCardProps) => {
  return (
    <Card id='teacher-home-shortcuts-card'>
      <CardContent>
        <Grid container spacing={6}>
          {groups.map((group) => (
            <Grid key={group.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500, mb: 1 }}>
                {group.title}
              </Typography>
              <List disablePadding>
                {group.items.map((item) => (
                  <ListItem key={item.id} disablePadding>
                    <ListItemButton
                      id={`teacher-home-shortcut-${item.id}`}
                      component={NextLink}
                      href={item.path}
                      sx={{ px: 0 }}
                    >
                      <ListItemText primary={item.title} slotProps={{ primary: { variant: 'body2' } }} />
                      <ChevronRight fontSize='small' />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ShortcutsCard;
