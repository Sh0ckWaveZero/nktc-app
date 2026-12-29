'use client';

import { useMemo } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';

import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { DailyBreakdownDatum } from '@/hooks/queries/useStatistics';

import { formatThaiShortDate, formatThaiWeekday } from '../statistics-format.utils';
import { FOLLOW_UP_BELOW_RATE } from '../statistics-page.utils';

const COUNT_COLUMNS = [
  { field: 'present', headerName: 'มา' },
  { field: 'late', headerName: 'สาย' },
  { field: 'leave', headerName: 'ลา' },
  { field: 'absent', headerName: 'ขาด' },
  { field: 'internship', headerName: 'ฝึกงาน' },
  { field: 'checkedRecords', headerName: 'เช็คชื่อรวม' },
];

const columns: GridColDef<DailyBreakdownDatum>[] = [
  {
    field: 'date',
    headerName: 'วันที่',
    flex: 1.2,
    minWidth: 150,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5 }}>
        <Typography sx={{ fontWeight: FONT_WEIGHTS.medium }}>{formatThaiShortDate(row.date)}</Typography>
        <Typography variant='caption'>{formatThaiWeekday(row.date)}</Typography>
      </Box>
    ),
  },
  ...COUNT_COLUMNS.map((column): GridColDef<DailyBreakdownDatum> => ({
    ...column,
    flex: 0.7,
    minWidth: 90,
    align: 'right',
    headerAlign: 'right',
    valueFormatter: (value: number) => value.toLocaleString('th-TH'),
  })),
  {
    field: 'attendanceRate',
    headerName: 'อัตราเข้าแถว',
    flex: 1.4,
    minWidth: 200,
    align: 'right',
    headerAlign: 'right',
    renderCell: ({ row }) => (
      <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        {row.attendanceRate < FOLLOW_UP_BELOW_RATE && <StatusBadge tone='error' label='ต้องติดตาม' />}
        <span>{row.attendanceRate.toFixed(2)}%</span>
      </Stack>
    ),
  },
];

const NoCheckIns = () => <TableEmptyState text='ยังไม่มีการเช็คชื่อในช่วงวันที่นี้' />;

const DailyBreakdownTable = ({ dailyData }: { dailyData: DailyBreakdownDatum[] }) => {
  const newestFirst = useMemo(() => dailyData.toReversed(), [dailyData]);

  return (
    <AppDataGrid
      fillHeight
      aria-label='สถิติการเช็คชื่อรายวัน'
      rows={newestFirst}
      columns={columns as GridColDef[]}
      getRowId={(row) => row.date}
      initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
      slots={{ noRowsOverlay: NoCheckIns }}
      card={{ title: 'date', subtitle: [], trailing: 'attendanceRate' }}
    />
  );
};

export default DailyBreakdownTable;
