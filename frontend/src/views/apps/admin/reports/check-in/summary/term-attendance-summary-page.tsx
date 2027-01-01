'use client';

import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';
import { parseISO } from 'date-fns';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'react-toastify';

import { FaFileExcel } from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import PageSummaryBar, { type SummaryStat } from '@/@core/components/page-header/page-summary-bar';
import { useAttendanceSummary } from '@/hooks/use-attendance-summary';
import Can from '@/layouts/components/acl/Can';
import { useAcademicYearStore } from '@/store/academic-year';
import type { AttendanceSummary } from '@/types/apps/attendance-summary';
import { exportAttendanceSummary, formatAttendanceRate } from '@/utils/attendance-summary';

import ResetAttendanceTermButton from '../reset-attendance-term-button';
import AttendanceSummaryDashboard from './attendance-summary-dashboard';
import AttendanceSummaryFilters from './attendance-summary-filters';

const getStats = (data: AttendanceSummary | undefined): SummaryStat[] => {
  const isLoading = !data;
  return [
    {
      label: 'อัตรามาตรงเวลา',
      value: formatAttendanceRate(data?.totals.punctualityRate ?? null),
      dotColor: 'success.main',
      isLoading,
    },
    {
      label: 'นักเรียนที่มีข้อมูล',
      value: `${(data?.uniqueStudents ?? 0).toLocaleString('th-TH')} คน`,
      dotColor: 'primary.main',
      isLoading,
    },
    {
      label: 'ขาดเรียนสะสม',
      value: `${(data?.totals.absent ?? 0).toLocaleString('th-TH')} ครั้ง`,
      dotColor: 'error.main',
      isLoading,
    },
    {
      label: 'วันที่เช็คชื่อแล้ว',
      value: `${(data?.recordedDays ?? 0).toLocaleString('th-TH')} วัน`,
      dotColor: 'info.main',
      isLoading,
    },
  ];
};

const ExportButton = ({ data }: { data: AttendanceSummary | undefined }) => {
  const [isExporting, setIsExporting] = useState(false);
  const handleExport = async () => {
    if (!data) return;
    setIsExporting(true);
    try {
      await exportAttendanceSummary(data);
    } catch {
      toast.error('ดาวน์โหลดไฟล์ Excel ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      id='attendance-summary-export-button'
      variant='contained'
      size='small'
      startIcon={<FaFileExcel />}
      disabled={isExporting || !data?.totals.total}
      onClick={() => void handleExport()}
    >
      ดาวน์โหลด Excel
    </Button>
  );
};

const RetryAlert = ({ id, message, onRetry }: { id: string; message: string; onRetry: () => void }) => (
  <Alert
    severity='error'
    action={
      <Button id={id} color='inherit' size='small' onClick={onRetry}>
        ลองอีกครั้ง
      </Button>
    }
  >
    {message}
  </Alert>
);

const PageLoading = () => (
  <Stack aria-busy='true' aria-label='กำลังโหลดปีการศึกษา' sx={{ gap: { xs: 4, md: 6 } }}>
    <Skeleton variant='rounded' height={180} />
    <Skeleton variant='rounded' height={400} />
  </Stack>
);

/** ปีที่ยังไม่มีวันเปิดเทอม ปีเก่ากำหนดย้อนหลังจากหน้านี้ไม่ได้ จึงบอกเหตุผลแทนการพาไปตั้งค่า */
const YearWithoutTerms = () => {
  const { academicYear, activeAcademicYear } = useAcademicYearStore();
  const isHistorical = academicYear !== activeAcademicYear;

  return (
    <Stack sx={{ gap: { xs: 4, md: 6 } }}>
      <PageSummaryBar id='attendance-summary-header' screenReaderTitle='สรุปการมาเรียนรายภาคเรียน' />
      <Alert
        severity='info'
        action={
          !isHistorical && (
            <Can permission='calendar.read'>
              <Button
                id='attendance-summary-open-calendar'
                component={Link}
                href='/apps/calendar'
                color='inherit'
                size='small'
              >
                ตั้งค่าปฏิทินการศึกษา
              </Button>
            </Can>
          )
        }
      >
        {isHistorical
          ? `ปีการศึกษา ${academicYear} ไม่มีวันเปิดเทอม จึงสรุปรายภาคเรียนไม่ได้`
          : 'กรุณาตั้งค่าปีการศึกษาและวันเปิดเทอมก่อนดูสรุปสถิติ'}
      </Alert>
    </Stack>
  );
};

const TermAttendanceSummaryPage = () => {
  const state = useAttendanceSummary();
  const { optionsQuery, summaryQuery, academicYear, selectedPeriod } = state;

  if (optionsQuery.isPending) return <PageLoading />;
  if (optionsQuery.isError) {
    return (
      <RetryAlert
        id='retry-attendance-summary-options'
        message='ไม่สามารถโหลดปีการศึกษาจากปฏิทินได้'
        onRetry={() => void optionsQuery.refetch()}
      />
    );
  }
  if (!state.selectedYear) return <YearWithoutTerms />;

  return (
    <Stack id='attendance-summary-page' sx={{ gap: { xs: 4, md: 6 } }}>
      <PageSummaryBar
        id='attendance-summary-header'
        screenReaderTitle='สรุปการมาเรียนรายภาคเรียน'
        facts={[
          selectedPeriod &&
            `${formatThaiDate(parseISO(selectedPeriod.startDate))} ถึง ${formatThaiDate(parseISO(selectedPeriod.endDate))}`,
          summaryQuery.data && `ข้อมูลถึง ${formatThaiDate(parseISO(summaryQuery.data.period.throughDate))}`,
        ]}
        stats={summaryQuery.isError ? undefined : getStats(summaryQuery.data)}
        actions={
          <>
            {academicYear !== null && selectedPeriod && (
              <Can permission={['attendance.delete', 'attendance.all']}>
                <ResetAttendanceTermButton
                  academicYear={academicYear}
                  term={state.selectedTerm}
                  termName={selectedPeriod.name}
                  startDate={parseISO(selectedPeriod.startDate)}
                  endDate={parseISO(selectedPeriod.endDate)}
                />
              </Can>
            )}
            <ExportButton data={summaryQuery.data} />
          </>
        }
      />
      <Box>
        <AttendanceSummaryFilters state={state} />
        {summaryQuery.isPending ? (
          <Skeleton variant='rounded' height={400} aria-label='กำลังคำนวณสถิติรายภาคเรียน' />
        ) : summaryQuery.isError ? (
          <RetryAlert
            id='retry-attendance-summary'
            message='ไม่สามารถโหลดสรุปสถิติของภาคเรียนนี้ได้'
            onRetry={() => void summaryQuery.refetch()}
          />
        ) : (
          <AttendanceSummaryDashboard key={`${academicYear}-${state.selectedTerm}`} data={summaryQuery.data} />
        )}
      </Box>
    </Stack>
  );
};

export default TermAttendanceSummaryPage;
