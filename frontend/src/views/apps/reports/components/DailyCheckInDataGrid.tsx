'use client';

import StudentProfileLink from '@/components/StudentProfileLink';
import type { ReactElement } from 'react';
import { Typography, alpha, styled } from '@mui/material';
import { gridClasses, type GridColDef, type GridPaginationModel } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import CustomChip from '@/@core/components/mui/chip';
import type { ThemeColor } from '@/@core/layouts/types';
import type { DailyReportRow } from '../daily-report.types';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import {
  AccountCancelOutline,
  AccountCheckOutline,
  AccountLockOutline,
  AlertOctagramOutline,
} from '@/@core/components/icon/lucide';
import DailyCheckInEditRowAction from './DailyCheckInEditRowAction';

const STATUS_ICONS: Record<string, ReactElement> = {
  present: <AccountCheckOutline />,
  absent: <AccountCancelOutline />,
  late: <AlertOctagramOutline />,
  leave: <AccountCancelOutline />,
  notCheckIn: <AlertOctagramOutline />,
  none: <AlertOctagramOutline />,
  internship: <AccountLockOutline />,
};

const STATUS_COLORS: Record<string, ThemeColor> = {
  present: 'success',
  absent: 'error',
  late: 'warning',
  leave: 'info',
  notCheckIn: 'error',
  none: 'error',
  internship: 'secondary',
};

const COMMON_STATUS_LABELS: Record<string, string> = {
  late: 'มาสาย',
  leave: 'ลา',
  notCheckIn: 'ยังไม่เช็คชื่อ',
  none: 'ยังไม่เช็คชื่อ',
  internship: 'นักศึกษาฝึกงาน',
};

const getEditDisabledReason = (status: string | null | undefined, loading: boolean) => {
  if (status === 'internship') return 'นักศึกษาฝึกงานไม่ต้องเช็คชื่อ';
  return loading ? 'กำลังโหลดข้อมูล' : undefined;
};

const NORMAL_OPACITY = 0.2;
const DataGridCustom = styled(AppDataGrid)(({ theme }) => ({
  [`& .${gridClasses.row}.internship`]: {
    backgroundColor: theme.palette.grey[200],
    ...theme.applyStyles('dark', {
      backgroundColor: theme.palette.grey[700],
    }),
    '&:hover, &.Mui-hovered': {
      backgroundColor: alpha(theme.palette.primary.main, NORMAL_OPACITY),
      '@media (hover: none)': {
        backgroundColor: 'transparent',
      },
    },
    '&.Mui-selected': {
      backgroundColor: alpha(theme.palette.primary.main, NORMAL_OPACITY + theme.palette.action.selectedOpacity),
      '&:hover, &.Mui-hovered': {
        backgroundColor: alpha(
          theme.palette.primary.main,
          NORMAL_OPACITY + theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity,
        ),
        '@media (hover: none)': {
          backgroundColor: alpha(theme.palette.primary.main, NORMAL_OPACITY + theme.palette.action.selectedOpacity),
        },
      },
    },
  },
}));

interface CellType {
  row: DailyReportRow;
}

interface DailyCheckInDataGridProps {
  rows: DailyReportRow[];
  loading: boolean;
  /** Labels for `present` and `absent`, which differ between the two kinds of check-in. */
  attendanceLabels: { present: string; absent: string };
  editButtonIdPrefix: string;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onEdit: (row: DailyReportRow) => void;
}

const DailyCheckInDataGrid = ({
  rows,
  loading,
  attendanceLabels,
  editButtonIdPrefix,
  paginationModel,
  onPaginationModelChange,
  onEdit,
}: DailyCheckInDataGridProps) => {
  const statusLabels: Record<string, string> = { ...COMMON_STATUS_LABELS, ...attendanceLabels };

  const columns: GridColDef[] = [
    {
      flex: 0.15,
      minWidth: 160,
      field: 'studentId',
      headerName: 'รหัสนักเรียน',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: CellType) => {
        const { student } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
          >
            {student.studentId}
          </Typography>
        );
      },
    },
    {
      flex: 0.25,
      minWidth: 220,
      field: 'fullName',
      headerName: 'ชื่อ-นามสกุล',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: CellType) => {
        const { account } = row;
        return (
          <StudentProfileLink studentKey={row.student.id}>
            <Typography
              data-student-name
              noWrap
              variant='subtitle2'
              component='span'
              sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
            >
              {account.title + '' + account.firstName + ' ' + account.lastName}
            </Typography>
          </StudentProfileLink>
        );
      },
    },
    {
      flex: 0.15,
      minWidth: 160,
      field: 'status',
      headerName: 'สถานะ',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: CellType) => {
        const { checkInStatus } = row;
        return (
          <CustomChip
            icon={STATUS_ICONS[checkInStatus]}
            skin='light'
            size='small'
            label={statusLabels[checkInStatus]}
            color={STATUS_COLORS[checkInStatus]}
            sx={{ textTransform: 'capitalize' }}
          />
        );
      },
    },
    {
      flex: 0.15,
      minWidth: 160,
      field: 'teacher',
      headerName: 'เช็คชื่อโดย',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: CellType) => {
        const {
          teacher: { account },
        } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
          >
            {(account.title ?? '') + account.firstName + ' ' + account.lastName}
          </Typography>
        );
      },
    },
    {
      ...ROW_ACTIONS_COLUMN,
      renderCell: ({ row }: CellType) => {
        const { status } = row.student;

        return (
          <DailyCheckInEditRowAction
            id={`${editButtonIdPrefix}-${row.id}`}
            disabledReason={getEditDisabledReason(status, loading)}
            row={row}
            onEdit={onEdit}
          />
        );
      },
    },
  ];

  return (
    <DataGridCustom
      columns={columns}
      rows={rows}
      loading={loading}
      getEstimatedRowHeight={() => 52}
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      pageSizeOptions={[10, 20, 50, { value: -1, label: 'ทั้งหมด' }]}
      getRowClassName={(params) => {
        const { status } = params.row.student;
        return status === 'internship' ? 'internship' : 'normal';
      }}
      sx={{
        '& .MuiDataGrid-cell': { py: 1, alignItems: 'center', display: 'flex', overflow: 'visible' },
        '& .MuiDataGrid-row': { overflow: 'visible' },
        overflow: 'visible',
      }}
    />
  );
};

export default DailyCheckInDataGrid;
