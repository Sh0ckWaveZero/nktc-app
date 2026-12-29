'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { format, subDays } from 'date-fns';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';

import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import StatusBadge, { type StatusTone } from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { useAuth } from '@/hooks/useAuth';

interface StudentCheckInRecord {
  id: string;
  checkInDate: string;
  note?: string | null;
  studentStatus: 'present' | 'absent' | 'late' | 'leave' | 'internship' | 'unknown';
}

type RangeDays = '7' | '30' | '90';

const DATE_FORMAT = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium' });

const STATUS_META: Record<StudentCheckInRecord['studentStatus'], { label: string; tone: StatusTone }> = {
  present: { label: 'มาเรียน', tone: 'success' },
  late: { label: 'มาสาย', tone: 'warning' },
  leave: { label: 'ลา', tone: 'info' },
  internship: { label: 'ฝึกงาน', tone: 'primary' },
  absent: { label: 'ขาดเรียน', tone: 'error' },
  unknown: { label: 'ไม่ระบุ', tone: 'neutral' },
};

const formatDate = (value: string): string => {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '-' : DATE_FORMAT.format(parsed);
};

const StudentCheckInReportPage = () => {
  const { user } = useAuth();
  const [rangeDays, setRangeDays] = useState<RangeDays>('30');
  const studentKey = user?.student?.id ?? '';
  const classroomId = user?.student?.classroom?.id ?? user?.student?.classroomId ?? '';

  const dateRange = useMemo(() => {
    const end = new Date();
    const start = subDays(end, Number(rangeDays) - 1);
    return {
      start: format(start, 'yyyy-MM-dd'),
      end: format(end, 'yyyy-MM-dd'),
    };
  }, [rangeDays]);

  const { data: rows = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['student-check-in-report', studentKey, classroomId, dateRange.start, dateRange.end],
    enabled: Boolean(studentKey && classroomId && authConfig.reportCheckInEndpoint),
    queryFn: async ({ signal }) => {
      const response = await httpClient.get<StudentCheckInRecord[]>(
        `${authConfig.reportCheckInEndpoint}/student/${encodeURIComponent(studentKey)}/classroom/${encodeURIComponent(classroomId)}/start-date/${dateRange.start}/end-date/${dateRange.end}/weekly-report`,
        { signal },
      );
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const stats = useMemo(() => {
    const count = (status: StudentCheckInRecord['studentStatus']) =>
      rows.filter((row) => row.studentStatus === status).length;
    return [
      { label: 'มาเรียน', value: count('present'), dotColor: 'success.main' as const },
      { label: 'มาสาย', value: count('late'), dotColor: 'warning.main' as const },
      { label: 'ลา', value: count('leave'), dotColor: 'info.main' as const },
      { label: 'ขาดเรียน', value: count('absent'), dotColor: 'error.main' as const },
    ];
  }, [rows]);

  const columns = useMemo<GridColDef<StudentCheckInRecord>[]>(
    () => [
      {
        field: 'checkInDate',
        headerName: 'วันที่',
        width: 170,
        renderCell: ({ row }) => formatDate(row.checkInDate),
      },
      {
        field: 'studentStatus',
        headerName: 'สถานะ',
        width: 140,
        renderCell: ({ row }) => {
          const meta = STATUS_META[row.studentStatus] ?? STATUS_META.unknown;
          return <StatusBadge compact tone={meta.tone} label={meta.label} />;
        },
      },
      {
        field: 'note',
        headerName: 'หมายเหตุ',
        flex: 1,
        minWidth: 200,
        renderCell: ({ row }) => row.note || '-',
      },
    ],
    [],
  );

  if (!studentKey || !classroomId) {
    return (
      <Stack sx={{ gap: { xs: 4, md: 6 } }}>
        <PageSummaryBar screenReaderTitle='การเช็คชื่อของฉัน' />
        <Alert
          severity='info'
          action={
            <Button component={Link} href='/apps/reports/check-in/summary' color='inherit' size='small'>
              ดูรายงานสรุป
            </Button>
          }
        >
          รายงานนี้ใช้สำหรับบัญชีนักเรียนที่ผูกกับห้องเรียนแล้ว
        </Alert>
      </Stack>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
      <PageSummaryBar
        screenReaderTitle='การเช็คชื่อของฉัน'
        isLoading={isLoading}
        stats={stats}
        actions={
          <SegmentedControl<RangeDays>
            value={rangeDays}
            onChange={setRangeDays}
            aria-label='ช่วงเวลาย้อนหลัง'
            options={[
              { value: '7', label: '7 วัน', id: 'student-checkin-range-7' },
              { value: '30', label: '30 วัน', id: 'student-checkin-range-30' },
              { value: '90', label: '90 วัน', id: 'student-checkin-range-90' },
            ]}
          />
        }
      />
      {isError ? (
        <Alert severity='error' action={<Button onClick={() => void refetch()}>ลองอีกครั้ง</Button>}>
          โหลดข้อมูลการเช็คชื่อไม่สำเร็จ
        </Alert>
      ) : (
        <AppDataGrid
          fillHeight
          aria-label='ประวัติการเช็คชื่อของฉัน'
          loading={isLoading}
          rows={rows}
          columns={columns as GridColDef[]}
          disableColumnSorting
          disableColumnFilter
          initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
          pageSizeOptions={[25, 50, 100]}
          card={{ subtitle: ['studentStatus', 'note'] }}
          localeText={{ ...THAI_GRID_PAGINATION, noRowsLabel: 'ไม่พบข้อมูลการเช็คชื่อในช่วงเวลานี้' }}
        />
      )}
    </Box>
  );
};

export default StudentCheckInReportPage;
