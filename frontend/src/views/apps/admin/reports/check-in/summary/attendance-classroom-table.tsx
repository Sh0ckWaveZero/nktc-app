import { Box, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { useState } from 'react';

import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { AttendanceSummary } from '@/types/apps/attendance-summary';
import { ATTENDANCE_STATUSES, formatAttendanceRate } from '@/utils/attendance-summary';

type Classroom = AttendanceSummary['classrooms'][number];

const FIRST_PAGE = { page: 0, pageSize: 10 };
const NUMBER_COLUMN = { align: 'right', headerAlign: 'right' } as const;

const columns: GridColDef<Classroom>[] = [
  {
    field: 'name',
    headerName: 'ห้องเรียน',
    flex: 1.2,
    minWidth: 180,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5 }}>
        <Typography sx={{ fontWeight: FONT_WEIGHTS.medium }}>{row.name}</Typography>
        <Typography variant='caption'>
          {row.uniqueStudents.toLocaleString('th-TH')} คน เช็คชื่อ {row.recordedDays.toLocaleString('th-TH')} วัน
        </Typography>
      </Box>
    ),
  },
  { field: 'departmentName', headerName: 'แผนกวิชา', flex: 1.4, minWidth: 200 },
  ...ATTENDANCE_STATUSES.map(({ key, label }): GridColDef<Classroom> => ({
    ...NUMBER_COLUMN,
    field: key,
    headerName: label,
    width: 100,
    valueFormatter: (value: number) => value.toLocaleString('th-TH'),
  })),
  {
    ...NUMBER_COLUMN,
    field: 'punctualityRate',
    headerName: 'มาตรงเวลา (%)',
    width: 140,
    valueFormatter: (value: number | null) => formatAttendanceRate(value),
  },
];

const NoClassrooms = () => <TableEmptyState text='ไม่พบห้องเรียนที่ตรงกับคำค้นหา' />;

const AttendanceClassroomTable = ({ classrooms }: { classrooms: Classroom[] }) => {
  const [search, setSearch] = useState('');
  const [paginationModel, setPaginationModel] = useState(FIRST_PAGE);
  const keyword = search.trim().toLowerCase();
  const rows = classrooms.filter((row) =>
    `${row.name} ${row.departmentName} ${row.levelName}`.toLowerCase().includes(keyword),
  );
  const handleSearch = (value: string) => {
    setSearch(value);
    setPaginationModel((model) => ({ ...model, page: 0 }));
  };

  return (
    <Box>
      <Box sx={{ pb: 4 }}>
        <WidgetHeader id='attendance-summary-classrooms-title' disablePadding title='แยกตามห้องเรียน' />
      </Box>
      <ListFilterBar id='attendance-summary-room-filters' onReset={search ? () => handleSearch('') : undefined}>
        <ListSearchField
          id='attendance-summary-room-search'
          label='ค้นหาห้องเรียนหรือแผนก'
          placeholder='พิมพ์ชื่อห้องหรือแผนก'
          value={search}
          onChange={handleSearch}
        />
      </ListFilterBar>
      <AppDataGrid
        aria-label='สรุปการเช็คชื่อแยกห้องเรียน'
        rows={rows}
        columns={columns as GridColDef[]}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        slots={{ noRowsOverlay: NoClassrooms }}
        card={{ title: 'name', subtitle: ['departmentName'], trailing: 'punctualityRate' }}
      />
    </Box>
  );
};

export default AttendanceClassroomTable;
