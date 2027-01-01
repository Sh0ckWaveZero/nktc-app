'use client';

import { useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';

import TeacherLoginLink from '@/components/teacher-logins/teacher-login-link';
import { useTeacherLoginDialog, type OpenTeacherLogins } from '@/components/teacher-logins/use-teacher-login-dialog';
import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { TeacherActivityDetail } from '@/hooks/queries/useStatistics';

import { formatThaiDateTime } from '../statistics-format.utils';

export type TeacherStatusFilter = ('inactive' | 'active')[];

interface TeacherActivityTableProps {
  teachers: TeacherActivityDetail[];
  status: TeacherStatusFilter;
  onStatusChange: (status: TeacherStatusFilter) => void;
}

const getColumns = (openLogins: OpenTeacherLogins | undefined): GridColDef<TeacherActivityDetail>[] => [
  {
    field: 'teacherName',
    headerName: 'ครู',
    flex: 1.4,
    minWidth: 200,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5 }}>
        <Typography sx={{ fontWeight: FONT_WEIGHTS.medium }}>{row.teacherName}</Typography>
        <Typography variant='caption'>{row.teacherId}</Typography>
      </Box>
    ),
  },
  {
    field: 'department',
    headerName: 'แผนกและสาขา',
    flex: 1.4,
    minWidth: 200,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5, minWidth: 0 }}>
        <Typography variant='body2' sx={{ color: 'text.primary' }}>
          {row.department || 'ไม่ระบุแผนก'}
        </Typography>
        <Typography variant='caption'>{row.program || 'ไม่ระบุสาขา'}</Typography>
      </Box>
    ),
  },
  {
    field: 'status',
    headerName: 'สถานะ',
    width: 150,
    valueGetter: (_value, row) => row.isActive,
    renderCell: ({ row }) => (
      <StatusBadge tone={row.isActive ? 'success' : 'warning'} label={row.isActive ? 'เช็คชื่อแล้ว' : 'ยังไม่เช็คชื่อ'} />
    ),
  },
  {
    field: 'checkInCount',
    headerName: 'จำนวนครั้ง',
    width: 130,
    align: 'right',
    headerAlign: 'right',
    renderCell: ({ row }) => {
      const count = row.checkInCount.toLocaleString('th-TH');
      return (
        <TeacherLoginLink
          id={`teacher-activity-logins-${row.teacherDbId}`}
          label={`${count} ครั้ง ดูประวัติการใช้งานของ${row.teacherName}`}
          onClick={
            openLogins && (() => openLogins({ id: row.teacherDbId, name: row.teacherName, department: row.department }))
          }
        >
          {count}
        </TeacherLoginLink>
      );
    },
  },
  {
    field: 'lastCheckInDate',
    headerName: 'เช็คชื่อล่าสุด',
    flex: 1,
    minWidth: 180,
    align: 'right',
    headerAlign: 'right',
    valueFormatter: (value: string | null) => formatThaiDateTime(value),
  },
];

const NoTeachers = () => <TableEmptyState text='ไม่พบครูตามเงื่อนไขที่เลือก' />;

const TeacherActivityTable = ({ teachers, status, onStatusChange }: TeacherActivityTableProps) => {
  const { openLogins, loginDialog } = useTeacherLoginDialog();
  const columns = useMemo(() => getColumns(openLogins), [openLogins]);
  const [search, setSearch] = useState('');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const showFirstPage = () => setPaginationModel((model) => ({ ...model, page: 0 }));

  const activeCount = teachers.filter((teacher) => teacher.isActive).length;

  const filteredTeachers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return teachers.filter(
      (teacher) =>
        matchesFacet(status, teacher.isActive ? 'active' : 'inactive') &&
        (teacher.teacherId.toLowerCase().includes(keyword) || teacher.teacherName.toLowerCase().includes(keyword)),
    );
  }, [search, status, teachers]);

  const changeSearch = (value: string) => {
    setSearch(value);
    showFirstPage();
  };
  const changeStatus = (value: string[]) => {
    onStatusChange(value as TeacherStatusFilter);
    showFirstPage();
  };

  return (
    <>
      <ListFilterBar
        id='teacher-activity-filters'
        onReset={
          search || status.length > 0
            ? () => {
                changeSearch('');
                changeStatus([]);
              }
            : undefined
        }
      >
        <ListSearchField
          id='teacher-activity-search-input'
          label='ค้นหาครู'
          placeholder='รหัสหรือชื่อครู'
          value={search}
          onChange={changeSearch}
        />
        <FacetFilter
          id='teacher-activity-status'
          label='สถานะ'
          options={[
            { value: 'inactive', label: `ยังไม่เช็คชื่อ (${teachers.length - activeCount})` },
            { value: 'active', label: `เช็คชื่อแล้ว (${activeCount})` },
          ]}
          value={status}
          onChange={changeStatus}
        />
      </ListFilterBar>
      <AppDataGrid
        fillHeight
        aria-label='การเช็คชื่อของครูรายบุคคล'
        rows={filteredTeachers}
        columns={columns as GridColDef[]}
        getRowId={(row) => row.teacherDbId}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        slots={{ noRowsOverlay: NoTeachers }}
        card={{ subtitle: [] }}
      />
      {loginDialog}
    </>
  );
};

export default TeacherActivityTable;
