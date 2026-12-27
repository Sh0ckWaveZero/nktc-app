'use client';

import type { CSSProperties } from 'react';
import { Box, Checkbox } from '@mui/material';

import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import {
  TableBodyCustom,
  TableCellHeaderCustom,
  TableContainerCustom,
  TableCustom,
  TableHeadCustom,
  TableHeaderRowCustom,
  TableRowCustom,
} from '@/@core/components/mui/table';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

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

interface CheckInStudent {
  id: string;
  studentId: string;
  title?: string;
  firstName?: string;
  lastName?: string;
}

interface CheckInDataGridProps {
  students: CheckInStudent[];
  loading: boolean;
  pageSize: number;
  currentPage: number;
  isPresentCheckAll: boolean;
  isAbsentCheckAll: boolean;
  isLateCheckAll: boolean;
  isLeaveCheckAll: boolean;
  isInternshipCheckAll: boolean;
  isPresentCheck: string[];
  isAbsentCheck: string[];
  isLateCheck: string[];
  isLeaveCheck: string[];
  isInternshipCheck: string[];
  hasSavedCheckIn: boolean;
  onPaginationModelChange: (model: { page: number; pageSize: number }) => void;
  onCellClick: (params: { field: string; row: CheckInStudent }) => void;
  onColumnHeaderClick: (params: { field: string }) => void;
}

const STATUS_COLUMNS: CheckInStatusColumn[] = [
  { field: 'present', label: 'เข้าร่วม', color: 'success', status: 'มาเรียน' },
  { field: 'absent', label: 'ไม่เข้าร่วม', color: 'error', status: 'ขาดเรียน' },
  { field: 'leave', label: 'ลา', color: 'info', status: 'ลา' },
  { field: 'late', label: 'สาย', color: 'warning', status: 'มาสาย' },
  { field: 'internship', label: 'ฝึกงาน', color: 'secondary', status: 'ฝึกงาน' },
];

// Name, one checkbox column per status, and the status chip.
const TOTAL_COLUMNS = STATUS_COLUMNS.length + 2;

const CheckInDataGrid = ({
  students,
  loading,
  pageSize,
  currentPage,
  isPresentCheckAll,
  isAbsentCheckAll,
  isLateCheckAll,
  isLeaveCheckAll,
  isInternshipCheckAll,
  isPresentCheck,
  isAbsentCheck,
  isLateCheck,
  isLeaveCheck,
  isInternshipCheck,
  hasSavedCheckIn,
  onPaginationModelChange,
  onCellClick,
  onColumnHeaderClick,
}: CheckInDataGridProps) => {
  const allChecked: Record<string, boolean> = {
    present: isPresentCheckAll,
    absent: isAbsentCheckAll,
    leave: isLeaveCheckAll,
    late: isLateCheckAll,
    internship: isInternshipCheckAll,
  };
  const checkedIds: Record<string, Set<string>> = {
    present: new Set(isPresentCheck),
    absent: new Set(isAbsentCheck),
    leave: new Set(isLeaveCheck),
    late: new Set(isLateCheck),
    internship: new Set(isInternshipCheck),
  };
  const validPageSize = fitPageSize(pageSize);
  const paginatedStudents = students.slice(currentPage * validPageSize, (currentPage + 1) * validPageSize);
  const isSelectAllDisabled = hasSavedCheckIn || students.length === 0;

  return (
    <Box
      id='checkin-students-datagrid'
      sx={{
        width: '100%',
        minHeight: 400,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: SHAPE_TOKENS.surface,
        overflow: 'hidden',
      }}
    >
      <TableContainerCustom
        id='checkin-students-table-container'
        component='div'
        data-status-columns={STATUS_COLUMNS.length}
        style={{ '--status-columns': STATUS_COLUMNS.length } as CSSProperties}
      >
        <TableCustom id='checkin-students-table' stickyHeader size='small'>
          <TableHeadCustom id='checkin-students-table-head'>
            <TableHeaderRowCustom id='checkin-students-table-header-row'>
              <TableCellHeaderCustom id='checkin-students-table-header-cell-fullname' sx={{ minWidth: 220 }}>
                <CheckInHeaderLabel>ชื่อ-สกุล</CheckInHeaderLabel>
              </TableCellHeaderCustom>

              {STATUS_COLUMNS.map(({ field, label, color }) => (
                <SelectAllHeaderCell
                  key={field}
                  cellId={`checkin-students-table-header-cell-${field}`}
                  contentId={`checkin-${field}-header`}
                  label={label}
                  disabled={isSelectAllDisabled}
                  onSelectAll={() => onColumnHeaderClick({ field })}
                >
                  <Checkbox
                    id={`checkin-${field}-select-all`}
                    color={color}
                    checked={allChecked[field]}
                    indeterminate={allChecked[field] && checkedIds[field].size !== students.length}
                    disabled={isSelectAllDisabled}
                    slotProps={{ input: { 'aria-label': `เลือก${label}ทั้งหมด` } }}
                  />
                </SelectAllHeaderCell>
              ))}

              <TableCellHeaderCustom
                id='checkin-students-table-header-cell-status'
                align='center'
                sx={{ minWidth: 110 }}
              >
                <CheckInHeaderLabel>สถานะ</CheckInHeaderLabel>
              </TableCellHeaderCustom>
            </TableHeaderRowCustom>
          </TableHeadCustom>
          <TableBodyCustom id='checkin-students-table-body'>
            {loading && <CheckInTableMessageRow idPrefix='checkin-students-table-loading' colSpan={TOTAL_COLUMNS} />}
            {!loading && paginatedStudents.length === 0 && (
              <CheckInTableMessageRow idPrefix='checkin-students-table-empty' colSpan={TOTAL_COLUMNS}>
                <TableEmptyState text='ไม่พบข้อมูล' />
              </CheckInTableMessageRow>
            )}
            {!loading &&
              paginatedStudents.map((row, index) => {
                const isInternshipRow = checkedIds.internship.has(row.id);
                const isLastRow = index === paginatedStudents.length - 1;
                const fullName = `${row.title}${row.firstName} ${row.lastName}`;

                return (
                  <TableRowCustom
                    key={row.id}
                    id={`checkin-students-table-row-${row.id}`}
                    className={isInternshipRow ? 'internship' : ''}
                    isInternship={isInternshipRow}
                  >
                    <StudentNameCell
                      id={`checkin-students-table-cell-fullname-${row.id}`}
                      isLastRow={isLastRow}
                      avatarRow={row}
                      fullName={fullName}
                      studentId={row.studentId}
                    />
                    {STATUS_COLUMNS.map(({ field, color, label }) => (
                      <StatusCheckboxCell
                        key={field}
                        id={`checkin-students-table-cell-${field}-${row.id}`}
                        isLastRow={isLastRow}
                        disabled={hasSavedCheckIn}
                        onToggle={() => onCellClick({ field, row })}
                      >
                        <Checkbox
                          id={`checkin-${field}-${row.id}`}
                          color={color}
                          checked={checkedIds[field].has(row.id)}
                          disabled={hasSavedCheckIn}
                          sx={{ padding: '4px' }}
                          slotProps={{ input: { 'aria-label': `${label}: ${fullName}` } }}
                        />
                      </StatusCheckboxCell>
                    ))}
                    <StudentStatusCell
                      cellId={`checkin-students-table-cell-status-${row.id}`}
                      chipId={`checkin-status-${row.id}`}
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
        id='checkin-students-table-pagination'
        count={students.length}
        page={currentPage}
        pageSize={validPageSize}
        onChange={onPaginationModelChange}
      />
    </Box>
  );
};

export default CheckInDataGrid;
