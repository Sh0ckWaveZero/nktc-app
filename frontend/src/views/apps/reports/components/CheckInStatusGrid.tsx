'use client';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import type { ReactNode } from 'react';
import { Box, Checkbox, Typography } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';
import type { GridColDef, GridPaginationModel } from '@mui/x-data-grid';

import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import type { SvgIconComponent } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import { useBeforeUnload } from '@/hooks/useBeforeUnload';

import { fitPageSize, PAGE_SIZE_OPTIONS } from '../utils/page-size';
import CheckInStudentList from './CheckInStudentList';
import StudentName from './StudentName';
import { hasUnsavedCheckIn } from './unsaved-check-in';

export interface CheckInStatusColumn {
  field: string;
  label: string;
  color: 'success' | 'error' | 'info' | 'warning' | 'secondary';
  status: string;
  icon: SvgIconComponent;
}

export interface CheckInRow {
  id: string;
  studentId: string;
  fullName: string;
  avatar: object;
  isLocked: boolean;
  /** Why a locked student has no status. */
  lockedLabel?: string;
}

interface CheckInStatusGridProps {
  /** Starts every id in the table. */
  idPrefix: string;
  rows: CheckInRow[];
  statuses: CheckInStatusColumn[];
  /** The students ticked in each status, by status field. */
  checkedIds: Record<string, ReadonlySet<string>>;
  /** The state of the select-all checkbox of a status. */
  getSelectAll: (field: string) => { checked: boolean; indeterminate: boolean };
  isSelectAllDisabled: boolean;
  loading: boolean;
  page: number;
  pageSize: number;
  /** Phone only: a button that calls the students that are left in a random order. */
  canPickRandom?: boolean;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onToggle: (field: string, studentId: string) => void;
  onToggleAll: (field: string) => void;
}

interface TickAreaProps {
  id: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** Fills the whole cell, so a tap beside the checkbox counts too. */
const TickArea = ({ id, disabled, onClick, children }: TickAreaProps) => (
  <Box
    id={id}
    onClick={() => !disabled && onClick()}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'stretch',
      width: '100%',
      minHeight: 44,
      cursor: disabled ? 'default' : 'pointer',
    }}
  >
    {children}
  </Box>
);

/** The table a teacher ticks attendance in: one checkbox column per status, or a list of buttons on a phone. */
const CheckInStatusGrid = ({
  idPrefix,
  rows,
  statuses,
  checkedIds,
  getSelectAll,
  isSelectAllDisabled,
  loading,
  page,
  pageSize,
  canPickRandom,
  onPaginationModelChange,
  onToggle,
  onToggleAll,
}: CheckInStatusGridProps) => {
  const isPhone = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'), { noSsr: true });
  const hasUnsavedWork = hasUnsavedCheckIn(rows, checkedIds);
  useBeforeUnload(hasUnsavedWork);

  if (isPhone) {
    return (
      <CheckInStudentList
        idPrefix={idPrefix}
        rows={rows}
        statuses={statuses}
        checkedIds={checkedIds}
        loading={loading}
        canPickRandom={canPickRandom}
        onToggle={onToggle}
      />
    );
  }

  const columns: GridColDef<CheckInRow>[] = [
    {
      field: 'fullName',
      headerName: 'ชื่อ-สกุล',
      flex: 1,
      minWidth: 200,
      sortable: false,
      renderCell: ({ row }) => <StudentName row={row} hasUnsavedWork={hasUnsavedWork} />,
    },
    ...statuses.map(({ field, label, color }): GridColDef<CheckInRow> => ({
      field,
      headerName: label,
      width: 116,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderHeader: () => (
        <TickArea
          id={`${idPrefix}-students-table-header-cell-${field}`}
          disabled={isSelectAllDisabled}
          onClick={() => onToggleAll(field)}
        >
          <Typography
            component='span'
            sx={{ fontSize: TYPE_SCALE.label.size, fontWeight: FONT_WEIGHTS.medium, color: 'text.primary' }}
          >
            {label}
          </Typography>
          <Checkbox
            id={`${idPrefix}-${field}-select-all`}
            size='small'
            color={color}
            {...getSelectAll(field)}
            disabled={isSelectAllDisabled}
            sx={{ p: 1 }}
            slotProps={{ input: { 'aria-label': `เลือก${label}ทั้งหมด` } }}
          />
        </TickArea>
      ),
      renderCell: ({ row }) => (
        <TickArea
          id={`${idPrefix}-students-table-cell-${field}-${row.id}`}
          disabled={row.isLocked}
          onClick={() => onToggle(field, row.id)}
        >
          <Checkbox
            id={`${idPrefix}-${field}-${row.id}`}
            color={color}
            checked={checkedIds[field].has(row.id)}
            disabled={row.isLocked}
            sx={{ p: 1 }}
            slotProps={{ input: { 'aria-label': `${label}: ${row.fullName}` } }}
          />
        </TickArea>
      ),
    })),
    {
      field: 'checkInStatus',
      headerName: 'สถานะ',
      width: 120,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: ({ row }) => {
        const ticked = statuses.find(({ field }) => checkedIds[field].has(row.id));
        return (
          <StatusBadge
            id={`${idPrefix}-status-${row.id}`}
            label={ticked?.status ?? row.lockedLabel ?? 'ยังไม่เช็ค'}
            tone={ticked?.color ?? 'default'}
          />
        );
      },
    },
  ];

  return (
    <Box id={`${idPrefix}-students-datagrid`} sx={{ width: '100%', minWidth: 0 }}>
      <AppDataGrid
        fillHeight
        rows={rows}
        columns={columns}
        loading={loading}
        columnHeaderHeight={68}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        paginationModel={{ page, pageSize: fitPageSize(pageSize) }}
        onPaginationModelChange={onPaginationModelChange}
        sx={{ '& .MuiDataGrid-columnHeaderTitleContainerContent': { overflow: 'visible' } }}
      />
    </Box>
  );
};

export default CheckInStatusGrid;
