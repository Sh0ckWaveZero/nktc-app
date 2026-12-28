'use client';

import { useState } from 'react';
import { Alert, Box, Button, Card, Typography } from '@mui/material';

import type { EntrySelection } from './report-config';
import ReportFilters from './report-filters';
import ReportHeader from './report-header';
import type { ReportPeriod } from './report-period';
import ReportSkeleton from './report-skeleton';
import ReportSummary from './report-summary';
import ReportTable from './report-table';
import RoomEntries from './room-entries';
import { useAttendanceReport, type AttendanceReportState } from './use-attendance-report';

interface ReportContentProps {
  report: AttendanceReportState;
  onSelect: (selection: EntrySelection) => void;
}

const ReportContent = ({ report, onSelect }: ReportContentProps) => {
  const { selectedDate, value, rooms, view, filters } = report;
  if (!selectedDate)
    return (
      <Card>
        <Typography sx={{ p: 6 }}>เลือกวันที่เพื่อดูรายงาน</Typography>
      </Card>
    );
  if (value instanceof Error || !value.checkIn) {
    return (
      <Alert
        severity='error'
        action={
          <Button color='inherit' onClick={report.refresh}>
            ลองอีกครั้ง
          </Button>
        }
      >
        โหลดรายงานไม่สำเร็จ
      </Alert>
    );
  }
  if (!rooms.length) {
    return (
      <Card>
        <Typography color='text.secondary' sx={{ p: 8, textAlign: 'center' }}>
          {value.checkIn.length ? 'ไม่มีห้องที่มีนักเรียนในช่วงที่เลือก' : 'ไม่มีข้อมูลการเช็กชื่อในช่วงที่เลือก'}
        </Typography>
      </Card>
    );
  }
  return (
    <>
      <ReportFilters report={report} />
      <Card sx={{ overflow: 'visible' }}>
        {view.visible.length ? (
          <ReportTable report={report} onSelect={onSelect} />
        ) : (
          <Typography role='status' sx={{ p: 5 }} align='center'>
            {filters.isPendingOnly ? 'ไม่พบห้องที่ยังไม่ได้เช็กชื่อตามตัวกรองที่เลือก' : 'ไม่พบห้องเรียนตามที่เลือก'}
          </Typography>
        )}
      </Card>
    </>
  );
};

interface ReportProps {
  isActivity?: boolean;
  period: ReportPeriod;
}

/** รายงานการมาเรียนของ admin แยกตามช่วงเวลาและชั้นปี */
const AttendanceReport = ({ period, isActivity = false }: ReportProps) => {
  const report = useAttendanceReport(period, isActivity);
  const [selection, setSelection] = useState<EntrySelection | null>(null);
  const { selectedDate, params, loading, rooms } = report;
  const { print, excel } = report.output;
  return (
    <Box
      sx={{
        '& button:focus-visible, & .Mui-focusVisible': {
          outline: '2px solid currentColor',
          outlineOffset: 2,
          zIndex: 1,
        },
        '& .MuiIconButton-root': { minWidth: 44, minHeight: 44 },
        '& :focus-visible': { scrollMarginBlock: '90px' },
        '@media (prefers-reduced-motion: reduce)': {
          '& .MuiLinearProgress-bar': { transition: 'none' },
          '& .MuiSkeleton-root': { animation: 'none' },
        },
      }}
    >
      <ReportHeader report={report} />
      {selection && params && <RoomEntries {...selection} {...params} onClose={() => setSelection(null)} />}
      {print.hasFailed && (
        <Alert severity='error' onClose={print.dismiss} sx={{ mb: 3 }}>
          เตรียมเอกสารไม่สำเร็จ กรุณาลองอีกครั้ง
        </Alert>
      )}
      {excel.hasFailed && (
        <Alert severity='error' onClose={excel.dismiss} sx={{ mb: 3 }}>
          สร้างไฟล์ Excel ไม่สำเร็จ กรุณาลองอีกครั้ง
        </Alert>
      )}
      {selectedDate && (loading || rooms.length > 0) && <ReportSummary report={report} />}
      {loading ? <ReportSkeleton isActivity={isActivity} /> : <ReportContent report={report} onSelect={setSelection} />}
    </Box>
  );
};

export default AttendanceReport;
