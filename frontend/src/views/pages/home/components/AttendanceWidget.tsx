'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { FlagOutline } from '@/@core/components/icon/lucide';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import PeriodHeader from '@/@core/components/dashboard/PeriodHeader';
import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import {
  formatCount,
  formatDisplayDate,
  getDailyBars,
  getDailyHighlights,
  getStatusRows,
  getStatusShares,
} from '../admin-home.utils';
import type { TermStatisticsResponse } from '@/hooks/queries/useStatistics';

const PillBarsChart = dynamic(() => import('@/@core/components/dashboard/PillBarsChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' sx={{ height: { xs: 224, sm: 256 } }} />,
});

interface AttendanceWidgetProps {
  statistics?: TermStatisticsResponse;
  showReportLink: boolean;
}

const AttendanceWidget = ({ statistics, showReportLink }: AttendanceWidgetProps) => {
  const [view, setView] = useState<'daily' | 'status'>('daily');
  const checkInStats = statistics?.studentCheckInStats;
  const { bestDay, worstDay } = getDailyHighlights(statistics?.dailyBreakdown ?? []);
  const statusShares = getStatusShares(checkInStats?.totals);
  const dailyBars = getDailyBars(statistics?.dailyBreakdown ?? []);

  return (
    <DashboardWidget id='admin-home-attendance-widget'>
      <WidgetHeader
        id='admin-home-attendance-title'
        icon={<FlagOutline />}
        title='อัตราการเข้าแถวหน้าเสาธง'
        action={
          showReportLink && (
            <Button
              id='admin-home-attendance-report-link'
              component={NextLink}
              href='/apps/admin/reports/check-in/daily'
              size='small'
            >
              ดูรายงานรายวัน
            </Button>
          )
        }
      />
      <PeriodHeader
        columns={[
          {
            label: 'เข้าแถวเฉลี่ย',
            value: checkInStats ? `${checkInStats.averageAttendanceRate.toFixed(2)}%` : '-',
            caption: `จาก ${formatCount(checkInStats?.totalCheckInDays)} วันที่เช็คชื่อ`,
          },
          {
            label: 'นักเรียนทั้งหมด',
            value: formatCount(statistics?.summary.scope.totalStudents),
            caption: `${formatCount(checkInStats?.checkedRecords)} รายการเช็คชื่อ`,
          },
          {
            label: 'วันที่เข้าแถวมากที่สุด',
            value: bestDay ? formatDisplayDate(bestDay.date) : '-',
            caption:
              bestDay && worstDay
                ? `น้อยที่สุด ${formatDisplayDate(worstDay.date)} (${worstDay.attendanceRate.toFixed(2)}%)`
                : 'ยังไม่มีการเช็คชื่อในเดือนนี้',
          },
        ]}
      />
      <Stack
        direction='row'
        useFlexGap
        sx={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', rowGap: 2, columnGap: 3 }}
      >
        <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1 }}>
          {getStatusRows(checkInStats?.totals).map((row) => (
            <Typography key={row.id} component='p' variant='caption'>
              {row.label}{' '}
              <Box component='span' sx={{ color: `${row.color}.text`, fontVariantNumeric: 'tabular-nums' }}>
                {formatCount(row.value)}
              </Box>
            </Typography>
          ))}
        </Stack>
        <SegmentedControl
          value={view}
          onChange={setView}
          aria-label='มุมมองอัตราการเข้าแถว'
          options={[
            { value: 'daily', label: 'รายวัน', id: 'admin-home-attendance-view-daily' },
            { value: 'status', label: 'สถานะ', id: 'admin-home-attendance-view-status' },
          ]}
        />
      </Stack>
      <Box sx={{ height: { xs: 224, sm: 256 } }}>
        {view === 'daily' ? (
          dailyBars.length > 0 ? (
            <PillBarsChart
              data={dailyBars}
              formatValue={(value) => `${value.toFixed(2)}%`}
              aria-label='อัตราการเข้าแถวรายวัน'
            />
          ) : (
            <WidgetMessage tone='empty'>ยังไม่มีการเช็คชื่อในเดือนนี้</WidgetMessage>
          )
        ) : (
          <>
            <Box
              sx={{
                display: 'flex',
                height: 8,
                borderRadius: SHAPE_TOKENS.full,
                overflow: 'hidden',
                bgcolor: 'action.hover',
                mb: 3,
              }}
            >
              {statusShares.map((row) => (
                <Box key={row.id} sx={{ width: `${row.share}%`, bgcolor: `${row.color}.main` }} />
              ))}
            </Box>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <Typography component='span' variant='caption'>
                        สถานะ
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography component='span' variant='caption'>
                        จำนวน
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography component='span' variant='caption'>
                        สัดส่วน
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {statusShares.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <Typography component='span' variant='body2'>
                          <Box
                            component='span'
                            aria-hidden
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: SHAPE_TOKENS.circle,
                              bgcolor: `${row.color}.main`,
                              mr: 1.5,
                              display: 'inline-block',
                            }}
                          />
                          {row.label}
                        </Typography>
                      </TableCell>
                      <TableCell align='right'>
                        <Typography component='span' variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                          {formatCount(row.value)}
                        </Typography>
                      </TableCell>
                      <TableCell align='right'>
                        <Typography component='span' variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                          {`${row.share.toFixed(1)}%`}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </>
        )}
      </Box>
    </DashboardWidget>
  );
};

export default AttendanceWidget;
