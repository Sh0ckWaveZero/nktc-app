'use client';

import CustomAvatar from '@/@core/components/mui/avatar';
import NextLink from 'next/link';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import type { AdminVisitSummaryRow } from '@/hooks/queries/useVisits';
import { formatCount, formatDisplayDate, getAdminVisitRecordedAt } from '../admin-home.utils';
import { HomeHeart } from '@/@core/components/icon/lucide';

interface RecentVisitsCardProps {
  rows: AdminVisitSummaryRow[];
  isLoading: boolean;
  isError: boolean;
}

const RecentVisitsCard = ({ rows, isLoading, isError }: RecentVisitsCardProps) => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title='เยี่ยมบ้านล่าสุด'
        avatar={
          <CustomAvatar aria-hidden variant='rounded' color='info'>
            <HomeHeart />
          </CustomAvatar>
        }
        sx={{ px: { xs: 4, sm: 6 } }}
        slotProps={{ title: { variant: 'h6', component: 'h2' } }}
        action={
          <Button
            id='admin-home-open-visit-report-button'
            component={NextLink}
            href='/apps/admin/reports/visit'
            size='small'
          >
            ดูรายงานเยี่ยมบ้าน
          </Button>
        }
      />
      {isLoading ? (
        <CardContent sx={{ pt: 0 }}>
          <Skeleton variant='rounded' height={280} />
        </CardContent>
      ) : rows.length > 0 ? (
        <List disablePadding sx={{ pb: 2 }}>
          {rows.map((row) => (
            <ListItem key={row.id} sx={{ px: { xs: 4, sm: 6 }, gap: 4 }}>
              <ListItemText primary={row.teacherName} secondary={row.classroomName} />
              <ListItemText
                primary={`${formatCount(row.recordedStudentCount)} จาก ${formatCount(row.studentCount)} คน`}
                secondary={formatDisplayDate(getAdminVisitRecordedAt(row))}
                sx={{ flex: '0 0 auto', textAlign: 'right' }}
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <CardContent sx={{ pt: 0 }}>
          <Typography variant='body2'>{isError ? 'โหลดข้อมูลไม่สำเร็จ' : 'ยังไม่มีบันทึกเยี่ยมบ้านในปีการศึกษานี้'}</Typography>
        </CardContent>
      )}
    </Card>
  );
};

export default RecentVisitsCard;
