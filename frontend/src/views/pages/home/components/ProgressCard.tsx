'use client';

import type { ReactNode } from 'react';

import NextLink from 'next/link';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';

import CustomAvatar from '@/@core/components/mui/avatar';

import { cardColumnSx } from './card-column-sx';

interface ProgressCardProps {
  id: string;
  title: string;
  icon: ReactNode;
  color: 'success' | 'warning';
  done: number;
  total: number;
  isError: boolean;
  actionLabel: string;
  /** Left out when the user may not open the page */
  href?: string;
}

const ProgressCard = ({ id, title, icon, color, done, total, isError, actionLabel, href }: ProgressCardProps) => (
  <Card id={`teacher-home-${id}-card`} sx={{ height: '100%' }}>
    <CardContent sx={cardColumnSx}>
      <CustomAvatar aria-hidden variant='rounded' color={color} sx={{ width: 44, height: 44, boxShadow: 3 }}>
        {icon}
      </CustomAvatar>
      <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
      {isError ? (
        <Typography variant='body2'>โหลดข้อมูลไม่สำเร็จ</Typography>
      ) : (
        <>
          <Typography variant='h5' component='p'>
            {done} จาก {total} คน
          </Typography>
          <LinearProgress
            variant='determinate'
            color={color}
            value={total > 0 ? (done / total) * 100 : 0}
            aria-label={title}
            sx={{ width: '100%', height: 8, borderRadius: 'var(--shape-control, 6px)' }}
          />
        </>
      )}
      {href && (
        <Button
          id={`teacher-home-${id}-button`}
          component={NextLink}
          href={href}
          variant='outlined'
          size='small'
          sx={{ mt: 'auto' }}
        >
          {actionLabel}
        </Button>
      )}
    </CardContent>
  </Card>
);

export default ProgressCard;
