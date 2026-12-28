import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import FallbackSpinner from '@/@core/components/spinner';
import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import {
  TableBodyCustom,
  TableCellCustom,
  TableContainerCustom,
  TableCustom,
  TableHeadCustom,
  TableHeaderRowCustom,
  TablePaginationCustom,
  TableRowCustom,
} from '@/@core/components/mui/table';
import IndividualRecordRow from '@/views/apps/record-goodness/components/IndividualRecordRow';
import RecordTableHeaderCell from '@/views/apps/record-goodness/components/RecordTableHeaderCell';
import type { IndividualRecordStudent } from '@/views/apps/record-goodness/types';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

interface IndividualRecordTableProps {
  idPrefix: string;
  recordKey: 'badnessIndividual' | 'goodnessIndividual';
  latestLabel: string;
  actionLabel: string;
  students: IndividualRecordStudent[];
  loading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onRecord: (row: IndividualRecordStudent) => void;
}

const IndividualRecordTable = ({
  idPrefix,
  recordKey,
  latestLabel,
  actionLabel,
  students,
  loading,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onRecord,
}: IndividualRecordTableProps) => {
  const isEmpty = students.length === 0;
  const visibleStudents = students.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <Box
      id={`${idPrefix}-datagrid`}
      sx={{ width: '100%', height: '100%', minHeight: 400, display: 'flex', flexDirection: 'column' }}
    >
      <TableContainerCustom id={`${idPrefix}-table-container`} component={Paper}>
        <TableCustom id={`${idPrefix}-table`} stickyHeader size='small'>
          <TableHeadCustom id={`${idPrefix}-table-head`}>
            <TableHeaderRowCustom id={`${idPrefix}-table-header-row`}>
              <RecordTableHeaderCell id={`${idPrefix}-table-header-cell-fullname`} minWidth={230}>
                ชื่อ-นามสกุล
              </RecordTableHeaderCell>
              <RecordTableHeaderCell id={`${idPrefix}-table-header-cell-classroom`} minWidth={300}>
                ชั้นเรียน
              </RecordTableHeaderCell>
              <RecordTableHeaderCell id={`${idPrefix}-table-header-cell-latest`} minWidth={200}>
                {latestLabel}
              </RecordTableHeaderCell>
              <RecordTableHeaderCell id={`${idPrefix}-table-header-cell-action`} minWidth={150} align='center'>
                ดำเนินการ
              </RecordTableHeaderCell>
            </TableHeaderRowCustom>
          </TableHeadCustom>
          <TableBodyCustom id={`${idPrefix}-table-body`}>
            {loading ? (
              <TableRowCustom id={`${idPrefix}-table-loading-row`}>
                <TableCellCustom id={`${idPrefix}-table-loading-cell`} colSpan={4} align='center' sx={{ height: 400 }}>
                  <FallbackSpinner compact />
                </TableCellCustom>
              </TableRowCustom>
            ) : visibleStudents.length === 0 ? (
              <TableRowCustom id={`${idPrefix}-table-empty-row`}>
                <TableCellCustom id={`${idPrefix}-table-empty-cell`} colSpan={4} align='center' sx={{ height: 400 }}>
                  <TableEmptyState text='ไม่พบข้อมูลนักเรียน' />
                </TableCellCustom>
              </TableRowCustom>
            ) : (
              visibleStudents.map((row, index) => (
                <IndividualRecordRow
                  key={row.id}
                  idPrefix={idPrefix}
                  row={row}
                  records={row[recordKey]}
                  isLastRow={index === visibleStudents.length - 1}
                  actionLabel={actionLabel}
                  onRecord={onRecord}
                />
              ))
            )}
          </TableBodyCustom>
        </TableCustom>
      </TableContainerCustom>

      <TablePaginationCustom
        id={`${idPrefix}-table-pagination`}
        component='div'
        count={students.length}
        page={page}
        onPageChange={(_event: unknown, newPage: number) => onPageChange(newPage)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={(event) => onPageSizeChange(parseInt(event.target.value, 10))}
        rowsPerPageOptions={isEmpty ? [] : PAGE_SIZE_OPTIONS}
        labelRowsPerPage={isEmpty ? '' : 'แสดง:'}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} จากทั้งหมด ${count}`}
      />
    </Box>
  );
};

export default IndividualRecordTable;
