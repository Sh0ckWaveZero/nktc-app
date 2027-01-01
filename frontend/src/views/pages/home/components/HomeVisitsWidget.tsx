'use client';

import NextLink from 'next/link';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { HomeHeart } from '@/@core/components/icon/lucide';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetListRow from '@/@core/components/dashboard/WidgetListRow';
import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import WidgetValue from '@/@core/components/dashboard/WidgetValue';
import { formatCount, formatDisplayDate, getAdminVisitRecordedAt } from '../admin-home.utils';
import type { AdminVisitSummaryRow } from '@/hooks/queries/useVisits';

interface HomeVisitsWidgetProps {
  rows: AdminVisitSummaryRow[];
  visitTeacherCount: number | null;
  isLoading: boolean;
  isError: boolean;
  showReportLink: boolean;
}

const HomeVisitsWidget = ({ rows, visitTeacherCount, isLoading, isError, showReportLink }: HomeVisitsWidgetProps) => (
  <DashboardWidget id='admin-home-visits-widget'>
    <WidgetHeader
      id='admin-home-visits-title'
      icon={<HomeHeart />}
      title='เยี่ยมบ้าน'
      action={
        showReportLink && (
          <Button
            id='admin-home-open-visit-report-button'
            component={NextLink}
            href='/apps/admin/reports/visit'
            size='small'
          >
            ดูรายงานเยี่ยมบ้าน
          </Button>
        )
      }
    />
    <WidgetValue
      size='lg'
      value={visitTeacherCount === null ? '-' : formatCount(visitTeacherCount)}
      unit='คน'
      caption='ครูที่บันทึกเยี่ยมบ้านในปีการศึกษานี้'
    />
    {isLoading ? (
      <Skeleton variant='rounded' height={120} />
    ) : rows.length > 0 ? (
      <List disablePadding sx={{ mt: -2 }}>
        {rows.map((row) => (
          <WidgetListRow
            key={row.id}
            primary={row.teacherName}
            secondary={row.classroomName}
            trailing={
              <Stack sx={{ textAlign: 'right' }}>
                <Typography component='span' variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatCount(row.recordedStudentCount)} จาก {formatCount(row.studentCount)} คน
                </Typography>
                <Typography component='span' variant='caption'>
                  {formatDisplayDate(getAdminVisitRecordedAt(row))}
                </Typography>
              </Stack>
            }
          />
        ))}
      </List>
    ) : (
      <WidgetMessage tone={isError ? 'error' : 'empty'}>
        {isError ? 'โหลดข้อมูลไม่สำเร็จ' : 'ยังไม่มีบันทึกเยี่ยมบ้านในปีการศึกษานี้'}
      </WidgetMessage>
    )}
  </DashboardWidget>
);

export default HomeVisitsWidget;
