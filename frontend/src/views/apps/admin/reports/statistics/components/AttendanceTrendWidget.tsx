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
import {
  FOLLOW_UP_BELOW_RATE,
  countFollowUpDays,
  getLowestDay,
  getMonthlyBars,
  getRepresentativeDailyData,
} from '../statistics-page.utils';

const MIN_CHART_HEIGHT = 300;
// The chart takes what is left of the card without making the card taller
const CHART_AREA_SX = { position: 'relative', flex: 1, minWidth: 0, minHeight: MIN_CHART_HEIGHT } as const;
const CHART_SX = { position: 'absolute', inset: 0 } as const;

const DailyAttendanceChart = dynamic(() => import('./DailyAttendanceChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height='100%' />,
});
const PillBarsChart = dynamic(() => import('@/@core/components/dashboard/PillBarsChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height='100%' />,
});

interface AttendanceTrendWidgetProps {
  statistics: TermStatisticsResponse;
}

const AttendanceTrendWidget = ({ statistics }: AttendanceTrendWidgetProps) => {
  const [view, setView] = useState<'daily' | 'monthly'>('daily');
  const { studentCheckInStats: stats, dailyChartData } = statistics;
  const monthlyBars = useMemo(() => getMonthlyBars(dailyChartData), [dailyChartData]);
  const { data: representativeDays, excludedCount } = useMemo(
    () => getRepresentativeDailyData(dailyChartData),
    [dailyChartData],
  );
  const lowestDay = getLowestDay(representativeDays);
  const followUpDays = countFollowUpDays(representativeDays);
  const hasData = dailyChartData.length > 0;
  const followUpCaption =
    excludedCount > 0
      ? `ต่ำกว่า ${FOLLOW_UP_BELOW_RATE}% จำนวน ${formatCount(followUpDays)} วัน (จาก ${formatCount(representativeDays.length)} วันปกติ)`
      : `ต่ำกว่า ${FOLLOW_UP_BELOW_RATE}% จำนวน ${formatCount(followUpDays)} วัน`;
  const dailyChartCaption =
    excludedCount > 0
      ? `เส้นประคือเกณฑ์ติดตาม ${FOLLOW_UP_BELOW_RATE}% (ไม่แสดงวันเสาร์-อาทิตย์หรือวันเช็คชื่อน้อยผิดปกติ ${formatCount(excludedCount)} วัน)`
      : `เส้นประคือเกณฑ์ติดตาม ${FOLLOW_UP_BELOW_RATE}%`;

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
            caption: followUpCaption,
          },
          {
            label: 'วันที่เข้าแถวน้อยที่สุด',
            value: lowestDay ? `${lowestDay.attendanceRate.toFixed(2)}%` : '-',
            caption: lowestDay ? formatThaiShortDate(lowestDay.date) : undefined,
          },
        ]}
      />
      <Box
        sx={{
          minHeight: MIN_CHART_HEIGHT,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {!hasData && <WidgetMessage tone='empty'>ยังไม่มีการเช็คชื่อในช่วงวันที่นี้</WidgetMessage>}
        {hasData && view === 'daily' && (
          <>
            <Box sx={CHART_AREA_SX}>
              <Box sx={CHART_SX}>
                <DailyAttendanceChart dailyData={representativeDays} height='100%' />
              </Box>
            </Box>
            <Typography component='p' variant='caption' sx={{ mt: 1 }}>
              {dailyChartCaption}
            </Typography>
          </>
        )}
        {hasData && view === 'monthly' && (
          <Box sx={CHART_AREA_SX}>
            <Box sx={CHART_SX}>
              <PillBarsChart
                data={monthlyBars}
                height='100%'
                formatValue={(value) => `อัตราเข้าแถว ${value.toFixed(2)}%`}
                aria-label='อัตราการเข้าแถวรายเดือน'
              />
            </Box>
          </Box>
        )}
      </Box>
    </DashboardWidget>
  );
};

export default AttendanceTrendWidget;
