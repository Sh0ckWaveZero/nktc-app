'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Box, Skeleton, Typography } from '@mui/material';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import PeriodHeader from '@/@core/components/dashboard/PeriodHeader';
import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import { FlagOutline } from '@/@core/components/icon/lucide';
import type { TermStatisticsResponse } from '@/hooks/queries/useStatistics';
import { formatCount } from '@/views/pages/home/admin-home.utils';

import { formatThaiShortDate } from '../statistics-format.utils';
import { FOLLOW_UP_BELOW_RATE, countFollowUpDays, getLowestDay, getMonthlyBars } from '../statistics-page.utils';

const CHART_HEIGHT = 300;

const DailyAttendanceChart = dynamic(() => import('./DailyAttendanceChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height={CHART_HEIGHT} />,
});
const PillBarsChart = dynamic(() => import('@/@core/components/dashboard/PillBarsChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height={CHART_HEIGHT} />,
});

interface AttendanceTrendWidgetProps {
  statistics: TermStatisticsResponse;
}

const AttendanceTrendWidget = ({ statistics }: AttendanceTrendWidgetProps) => {
  const [view, setView] = useState<'daily' | 'monthly'>('daily');
  const { studentCheckInStats: stats, dailyChartData } = statistics;
  const monthlyBars = useMemo(() => getMonthlyBars(dailyChartData), [dailyChartData]);
  const lowestDay = getLowestDay(dailyChartData);
  const hasData = dailyChartData.length > 0;

  return (
    <DashboardWidget id='term-statistics-attendance-widget'>
      <WidgetHeader
        id='term-statistics-attendance-title'
        icon={<FlagOutline />}
        title='อัตราการเข้าแถว'
        action={
          <SegmentedControl
            value={view}
            onChange={setView}
            aria-label='ช่วงเวลาของกราฟ'
            options={[
              { value: 'daily', label: 'รายวัน', id: 'term-statistics-chart-daily' },
              { value: 'monthly', label: 'รายเดือน', id: 'term-statistics-chart-monthly' },
            ]}
          />
        }
      />
      <PeriodHeader
        columns={[
          {
            label: 'เข้าแถวเฉลี่ย',
            value: hasData ? `${stats.averageAttendanceRate.toFixed(2)}%` : '-',
            caption: `มา ${formatCount(stats.totals.present)} จาก ${formatCount(stats.checkedRecords)} รายการเช็คชื่อ`,
          },
          {
            label: 'วันที่มีการเช็คชื่อ',
            value: `${formatCount(stats.totalCheckInDays)} วัน`,
            caption: `ต่ำกว่า ${FOLLOW_UP_BELOW_RATE}% จำนวน ${formatCount(countFollowUpDays(dailyChartData))} วัน`,
          },
          {
            label: 'วันที่เข้าแถวน้อยที่สุด',
            value: lowestDay ? `${lowestDay.attendanceRate.toFixed(2)}%` : '-',
            caption: lowestDay ? formatThaiShortDate(lowestDay.date) : undefined,
          },
        ]}
      />
      <Box sx={{ minHeight: CHART_HEIGHT, display: 'grid', alignItems: 'center' }}>
        {!hasData && <WidgetMessage tone='empty'>ยังไม่มีการเช็คชื่อในช่วงวันที่นี้</WidgetMessage>}
        {hasData && view === 'daily' && (
          <Box sx={{ minWidth: 0 }}>
            <DailyAttendanceChart dailyData={dailyChartData} height={CHART_HEIGHT} />
            <Typography component='p' variant='caption' sx={{ mt: 1 }}>
              เส้นประคือเกณฑ์ติดตาม {FOLLOW_UP_BELOW_RATE}%
            </Typography>
          </Box>
        )}
        {hasData && view === 'monthly' && (
          <PillBarsChart
            data={monthlyBars}
            height={CHART_HEIGHT}
            formatValue={(value) => `อัตราเข้าแถว ${value.toFixed(2)}%`}
            aria-label='อัตราการเข้าแถวรายเดือน'
          />
        )}
      </Box>
    </DashboardWidget>
  );
};

export default AttendanceTrendWidget;
