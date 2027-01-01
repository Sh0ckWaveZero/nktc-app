'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { useAuth } from '@/hooks/useAuth';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';

interface BehaviorRecord {
  id: string;
  goodnessDetail?: string | null;
  badnessDetail?: string | null;
  goodnessScore?: number | null;
  badnessScore?: number | null;
  goodDate?: string | null;
  badDate?: string | null;
}

interface BehaviorResponse {
  data: BehaviorRecord[];
  total: number;
}

interface StudentBehaviorReportProps {
  kind: 'goodness' | 'badness';
  screenReaderTitle: string;
}

const DATE_FORMAT = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium' });

const CONFIG = {
  goodness: {
    endpoint: authConfig.goodnessIndividualEndpoint,
    fallbackHref: '/apps/reports/goodness/all',
    fallbackLabel: 'ดูความดีทั้งวิทยาลัย',
    detailHeader: 'รายละเอียดความดี',
    scoreLabel: 'คะแนนสะสม',
    emptyLabel: 'ยังไม่มีบันทึกความดี',
    errorLabel: 'โหลดบันทึกความดีไม่สำเร็จ',
    tone: 'success' as const,
    prefix: '+',
    dotColor: 'success.main' as const,
  },
  badness: {
    endpoint: authConfig.badnessIndividualEndpoint,
    fallbackHref: '/apps/reports/badness/all',
    fallbackLabel: 'ดูพฤติกรรมทั้งวิทยาลัย',
    detailHeader: 'รายละเอียดพฤติกรรม',
    scoreLabel: 'คะแนนที่ถูกหัก',
    emptyLabel: 'ยังไม่มีบันทึกพฤติกรรมที่ไม่เหมาะสม',
    errorLabel: 'โหลดบันทึกพฤติกรรมไม่สำเร็จ',
    tone: 'error' as const,
    prefix: '-',
    dotColor: 'error.main' as const,
  },
};

const formatDate = (value?: string | null): string => {
  if (!value) return '-';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '-' : DATE_FORMAT.format(parsed);
};

/** รายงานความดีหรือพฤติกรรมส่วนบุคคลของนักเรียนที่เข้าสู่ระบบ */
const StudentBehaviorReport = ({ kind, screenReaderTitle }: StudentBehaviorReportProps) => {
  const { user } = useAuth();
  const meta = CONFIG[kind];
  const studentKey = user?.student?.id ?? '';

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-behavior-report', kind, studentKey],
    enabled: Boolean(studentKey && meta.endpoint),
    queryFn: async ({ signal }) => {
      const response = await httpClient.get<BehaviorResponse | BehaviorRecord[]>(
        `${meta.endpoint}/${encodeURIComponent(studentKey)}`,
        { params: { skip: 0, take: 100 }, signal },
      );
      if (Array.isArray(response.data)) {
        return { data: response.data, total: response.data.length };
      }
      return response.data;
    },
  });

  const rows = useMemo(() => data?.data ?? [], [data]);
  const totalScore = useMemo(
    () =>
      rows.reduce(
        (sum, row) => sum + Number(kind === 'goodness' ? row.goodnessScore ?? 0 : row.badnessScore ?? 0),
        0,
      ),
    [kind, rows],
  );

  const columns = useMemo<GridColDef<BehaviorRecord>[]>(
    () => [
      {
        field: 'date',
        headerName: 'วันที่บันทึก',
        width: 160,
        renderCell: ({ row }) => formatDate(kind === 'goodness' ? row.goodDate : row.badDate),
      },
      {
        field: 'detail',
        headerName: meta.detailHeader,
        flex: 1,
        minWidth: 220,
        renderCell: ({ row }) => (kind === 'goodness' ? row.goodnessDetail : row.badnessDetail) || '-',
      },
      {
        field: 'score',
        headerName: 'คะแนน',
        width: 120,
        align: 'right',
        headerAlign: 'right',
        renderCell: ({ row }) => {
          const score = Number(kind === 'goodness' ? row.goodnessScore ?? 0 : row.badnessScore ?? 0);
          return <StatusBadge compact tone={meta.tone} label={`${meta.prefix}${score}`} />;
        },
      },
    ],
    [kind, meta.detailHeader, meta.prefix, meta.tone],
  );

  if (!studentKey) {
    return (
      <Stack sx={{ gap: { xs: 4, md: 6 } }}>
        <PageSummaryBar screenReaderTitle={screenReaderTitle} />
        <Alert
          severity='info'
          action={
            <Button component={Link} href={meta.fallbackHref} color='inherit' size='small'>
              {meta.fallbackLabel}
            </Button>
          }
        >
          รายงานรายบุคคลใช้สำหรับบัญชีนักเรียน หากต้องการดูข้อมูลของนักเรียนทั้งหมดสามารถเปิดรายงานรวมทั้งวิทยาลัยได้
        </Alert>
      </Stack>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
      <PageSummaryBar
        screenReaderTitle={screenReaderTitle}
        isLoading={isLoading}
        stats={[
          { label: 'รายการทั้งหมด', value: data?.total ?? rows.length },
          { label: meta.scoreLabel, value: totalScore, dotColor: meta.dotColor },
        ]}
      />
      {isError ? (
        <Alert severity='error' action={<Button onClick={() => void refetch()}>ลองอีกครั้ง</Button>}>
          {meta.errorLabel}
        </Alert>
      ) : (
        <AppDataGrid
          fillHeight
          aria-label={screenReaderTitle}
          loading={isLoading}
          rows={rows}
          columns={columns as GridColDef[]}
          disableColumnSorting
          disableColumnFilter
          initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
          pageSizeOptions={[25, 50, 100]}
          card={{ subtitle: ['date', 'score'] }}
          localeText={{ ...THAI_GRID_PAGINATION, noRowsLabel: meta.emptyLabel }}
        />
      )}
    </Box>
  );
};

export default StudentBehaviorReport;
