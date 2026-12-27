'use client';

import NextLink from 'next/link';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';

import { cardColumnSx } from './card-column-sx';

interface ProgressCardProps {
  id: string;
  title: string;
  done: number;
  total: number;
  isError: boolean;
  actionLabel: string;
  href: string;
}

const ProgressCard = ({ id, title, done, total, isError, actionLabel, href }: ProgressCardProps) => (
  <Card id={`teacher-home-${id}-card`} sx={{ height: '100%' }}>
    <CardContent sx={cardColumnSx}>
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
            value={total > 0 ? (done / total) * 100 : 0}
            aria-label={title}
            sx={{ width: '100%' }}
          />
        </>
      )}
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
    </CardContent>
  </Card>
);

export default ProgressCard;
