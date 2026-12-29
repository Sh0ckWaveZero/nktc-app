import { Stack, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';
import {
  getAcademicWeekNumber,
  getAcademicWeeks,
  VOCATIONAL_CERTIFICATE_WEEKS,
  VOCATIONAL_DIPLOMA_WEEKS,
  type AcademicWeek,
} from '@/utils/academic-calendar';

interface AcademicWeeksTableProps {
  settings: AcademicCalendarSettings;
  today: Date;
}

const getColumns = (currentWeek: number | null): GridColDef<AcademicWeek>[] => [
  {
    field: 'number',
    headerName: 'สัปดาห์',
    width: 120,
    renderCell: ({ row }) => <Typography variant='body2'>สัปดาห์ที่ {row.number}</Typography>,
  },
  {
    field: 'start',
    headerName: 'ช่วงวันที่',
    flex: 1.4,
    minWidth: 280,
    valueGetter: (_value, row) => `${formatThaiDate(row.start)} ถึง ${formatThaiDate(row.end)}`,
  },
  {
    field: 'includesDiploma',
    headerName: 'ระดับชั้นที่เรียน',
    flex: 1,
    minWidth: 160,
    valueGetter: (_value, row) => (row.includesDiploma ? 'ปวช. และ ปวส.' : 'ปวช.'),
  },
  {
    field: 'note',
    headerName: 'หมายเหตุ',
    flex: 1.2,
    minWidth: 240,
    renderCell: ({ row }) => (
      <Stack direction='row' sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1.5, py: 1 }}>
        {row.number === currentWeek && <StatusBadge tone='success' label='สัปดาห์ปัจจุบัน' />}
        {row.number === VOCATIONAL_DIPLOMA_WEEKS && <StatusBadge tone='info' label='สิ้นสุด ปวส.' />}
        {row.number === VOCATIONAL_CERTIFICATE_WEEKS && <StatusBadge tone='warning' label='สิ้นสุด ปวช.' />}
      </Stack>
    ),
  },
];

const AcademicWeeksTable = ({ settings, today }: AcademicWeeksTableProps) => (
  <AppDataGrid
    aria-label='ตารางสัปดาห์ภาคเรียน'
    rows={getAcademicWeeks(settings)}
    columns={getColumns(getAcademicWeekNumber(settings, today)) as GridColDef[]}
    getRowId={(row) => row.number}
    disableColumnSorting
    hideFooter
    initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
    card={{ title: 'number', subtitle: ['start', 'includesDiploma'], trailing: 'note' }}
  />
);

export default AcademicWeeksTable;
