'use client';

import type { CSSProperties } from 'react';
import { Box, Paper, Typography } from '@mui/material';

import { CheckboxStyled } from '@/@core/components/mui/table/CheckboxStyled';
import {
  TableBodyCustom,
  TableCellHeaderCustom,
  TableContainerCustom,
  TableCustom,
  TableHeadCustom,
  TableHeaderRowCustom,
  TableRowCustom,
} from '@/@core/components/mui/table';

import {
  CheckInHeaderLabel,
  CheckInTableMessageRow,
  SelectAllHeaderCell,
  StatusCheckboxCell,
  StudentNameCell,
  StudentStatusCell,
  type CheckInStatusColumn,
} from '../../components/CheckInTableCells';
import CheckInTablePagination from '../../components/CheckInTablePagination';
import { fitPageSize } from '../../utils/page-size';
import type { ActivityStudent } from '../hooks/useActivityCheckInEntry';

interface ActivityCheckInDataGridProps {
  students: ActivityStudent[];
  loading: boolean;
  pageSize: number;
  currentPage: number;
  presentIds: string[];
  absentIds: string[];
  hasSavedCheckIn: boolean;
  onPaginationModelChange: (model: { page: number; pageSize: number }) => void;
  onCellClick: (params: { field: string; row: ActivityStudent }) => void;
  onColumnHeaderClick: (params: { field: string }) => void;
}

const STATUS_COLUMNS: CheckInStatusColumn[] = [
  { field: 'present', label: 'เข้าร่วม', color: 'success', status: 'เข้าร่วม' },
  { field: 'absent', label: 'ไม่เข้าร่วม', color: 'error', status: 'ไม่เข้าร่วม' },
];

// Name, one checkbox column per status, and the status chip.
const TOTAL_COLUMNS = STATUS_COLUMNS.length + 2;

const ActivityCheckInDataGrid = ({
  students,
  loading,
  pageSize,
  currentPage,
  presentIds,
  absentIds,
  hasSavedCheckIn,
  onPaginationModelChange,
  onCellClick,
  onColumnHeaderClick,
}: ActivityCheckInDataGridProps) => {
  const checkedIds: Record<string, Set<string>> = { present: new Set(presentIds), absent: new Set(absentIds) };
  const selectableStudents = students.filter(({ status }) => status !== 'internship');
  const validPageSize = fitPageSize(pageSize);
  const paginatedStudents = students.slice(currentPage * validPageSize, (currentPage + 1) * validPageSize);
  const isSelectAllDisabled = hasSavedCheckIn || selectableStudents.length === 0;

  return (
    <Box
      id='activity-checkin-students-datagrid'
      sx={{
        width: '100%',
        height: '100%',
        minHeight: 400,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TableContainerCustom
        id='activity-checkin-students-table-container'
        component={Paper}
        data-status-columns={STATUS_COLUMNS.length}
        style={{ '--status-columns': STATUS_COLUMNS.length } as CSSProperties}
      >
        <TableCustom id='activity-checkin-students-table' stickyHeader size='small'>
          <TableHeadCustom id='activity-checkin-students-table-head'>
            <TableHeaderRowCustom id='activity-checkin-students-table-header-row'>
              <TableCellHeaderCustom id='activity-checkin-students-table-header-cell-fullname' sx={{ minWidth: 220 }}>
                <CheckInHeaderLabel>ชื่อ-สกุล</CheckInHeaderLabel>
              </TableCellHeaderCustom>

              {STATUS_COLUMNS.map(({ field, label, color }) => {
                const selectedCount = selectableStudents.filter(({ id }) => checkedIds[field].has(id)).length;
                const isAllChecked = selectedCount > 0 && selectedCount === selectableStudents.length;

                return (
                  <SelectAllHeaderCell
                    key={field}
                    cellId={`activity-checkin-students-table-header-cell-${field}`}
                    contentId={`activity-checkin-${field}-header`}
                    label={label}
                    disabled={isSelectAllDisabled}
                    onSelectAll={() => onColumnHeaderClick({ field })}
                  >
                    <CheckboxStyled
                      id={`activity-checkin-${field}-select-all`}
                      color={color}
                      checked={isAllChecked}
                      indeterminate={selectedCount > 0 && !isAllChecked}
                      disabled={isSelectAllDisabled}
                      slotProps={{ input: { 'aria-label': `เลือก${label}ทั้งหมด` } }}
                    />
                  </SelectAllHeaderCell>
                );
              })}

              <TableCellHeaderCustom
                id='activity-checkin-students-table-header-cell-status'
                align='center'
                sx={{ minWidth: 110 }}
              >
                <CheckInHeaderLabel>สถานะ</CheckInHeaderLabel>
              </TableCellHeaderCustom>
            </TableHeaderRowCustom>
          </TableHeadCustom>
          <TableBodyCustom id='activity-checkin-students-table-body'>
            {loading && (
              <CheckInTableMessageRow idPrefix='activity-checkin-students-table-loading' colSpan={TOTAL_COLUMNS} />
            )}
            {!loading && paginatedStudents.length === 0 && (
              <CheckInTableMessageRow idPrefix='activity-checkin-students-table-empty' colSpan={TOTAL_COLUMNS}>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  ไม่พบข้อมูลนักเรียน
                </Typography>
              </CheckInTableMessageRow>
            )}
            {!loading &&
              paginatedStudents.map((row, index) => {
                const isLastRow = index === paginatedStudents.length - 1;
                const isLocked = hasSavedCheckIn || row.status === 'internship';
                const account = row.user?.account ?? row;
                const fullName = `${account.title}${account.firstName} ${account.lastName}`;

                return (
                  <TableRowCustom key={row.id} id={`activity-checkin-students-table-row-${row.id}`}>
                    <StudentNameCell
                      id={`activity-checkin-students-table-cell-fullname-${row.id}`}
                      isLastRow={isLastRow}
                      avatarRow={{ ...row, ...account }}
                      fullName={fullName}
                      studentId={row.studentId}
                    />
                    {STATUS_COLUMNS.map(({ field, color, label }) => (
                      <StatusCheckboxCell
                        key={field}
                        id={`activity-checkin-students-table-cell-${field}-${row.id}`}
                        isLastRow={isLastRow}
                        disabled={isLocked}
                        onToggle={() => onCellClick({ field, row })}
                      >
                        <CheckboxStyled
                          id={`activity-checkin-${field}-${row.id}`}
                          color={color}
                          checked={checkedIds[field].has(row.id)}
                          disabled={isLocked}
                          sx={{ padding: '4px' }}
                          slotProps={{ input: { 'aria-label': `${label}: ${fullName}` } }}
                        />
                      </StatusCheckboxCell>
                    ))}
                    <StudentStatusCell
                      cellId={`activity-checkin-students-table-cell-status-${row.id}`}
                      chipId={`activity-checkin-status-${row.id}`}
                      isLastRow={isLastRow}
                      column={STATUS_COLUMNS.find(({ field }) => checkedIds[field].has(row.id))}
                    />
                  </TableRowCustom>
                );
              })}
          </TableBodyCustom>
        </TableCustom>
      </TableContainerCustom>
      <CheckInTablePagination
        id='activity-checkin-students-table-pagination'
        count={students.length}
        page={currentPage}
        pageSize={validPageSize}
        onChange={onPaginationModelChange}
      />
    </Box>
  );
};

export default ActivityCheckInDataGrid;
