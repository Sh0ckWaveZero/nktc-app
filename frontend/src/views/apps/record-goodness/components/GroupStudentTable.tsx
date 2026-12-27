import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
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
import { getStudentClassroom, getStudentId, getStudentName } from '@/utils/student';
import RecordTableHeaderCell from '@/views/apps/record-goodness/components/RecordTableHeaderCell';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const cellTextSx = { fontWeight: 400, color: 'text.primary', textDecoration: 'none' } as const;

interface GroupStudent {
  id: string;
}

interface GroupStudentTableProps {
  students: GroupStudent[];
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onRemoveStudent: (id: string) => void;
}

const GroupStudentTable = ({
  students,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onRemoveStudent,
}: GroupStudentTableProps) => {
  const isEmpty = students.length === 0;
  const visibleStudents = students.slice(page * pageSize, (page + 1) * pageSize);

  const handleRemove = (id: string) => {
    onRemoveStudent(id);
    // Step back when the last row of the current page is removed
    if (visibleStudents.length === 1 && page > 0) {
      onPageChange(page - 1);
    }
  };

  return (
    <Box id='record-goodness-group-datagrid' sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <TableContainerCustom id='record-goodness-group-table-container' component={Paper}>
        <TableCustom id='record-goodness-group-table' stickyHeader size='small'>
          <TableHeadCustom id='record-goodness-group-table-head'>
            <TableHeaderRowCustom id='record-goodness-group-table-header-row'>
              <RecordTableHeaderCell id='record-goodness-group-table-header-cell-studentId' minWidth={160}>
                รหัสนักเรียน
              </RecordTableHeaderCell>
              <RecordTableHeaderCell id='record-goodness-group-table-header-cell-fullName' minWidth={150}>
                ชื่อ-นามสกุล
              </RecordTableHeaderCell>
              <RecordTableHeaderCell id='record-goodness-group-table-header-cell-classroom' minWidth={160}>
                ชั้นเรียน
              </RecordTableHeaderCell>
              <RecordTableHeaderCell id='record-goodness-group-table-header-cell-action' minWidth={100} align='center'>
                ดำเนินการ
              </RecordTableHeaderCell>
            </TableHeaderRowCustom>
          </TableHeadCustom>
          <TableBodyCustom id='record-goodness-group-table-body'>
            {visibleStudents.length === 0 ? (
              <TableRowCustom id='record-goodness-group-table-empty-row'>
                <TableCellCustom
                  id='record-goodness-group-table-empty-cell'
                  colSpan={4}
                  align='center'
                  sx={{ height: 400 }}
                >
                  <TableEmptyState text='ยังไม่ได้เพิ่มนักเรียน' />
                </TableCellCustom>
              </TableRowCustom>
            ) : (
              visibleStudents.map((row, index) => {
                const { id } = row;
                const studentName = getStudentName(row);
                const classroom = getStudentClassroom(row);
                const isLastRow = index === visibleStudents.length - 1;
                const lastRowSx = isLastRow ? { borderBottom: 'none' } : {};

                return (
                  <TableRowCustom key={id} id={`record-goodness-group-table-row-${id}`}>
                    <TableCellCustom
                      data-label='รหัสนักเรียน'
                      id={`record-goodness-group-table-cell-studentId-${id}`}
                      isLastRow={isLastRow}
                      sx={{ minWidth: 160, ...lastRowSx }}
                    >
                      <Typography noWrap variant='body2' sx={cellTextSx}>
                        {getStudentId(row)}
                      </Typography>
                    </TableCellCustom>
                    <TableCellCustom
                      data-label='ชื่อ-นามสกุล'
                      id={`record-goodness-group-table-cell-fullName-${id}`}
                      isLastRow={isLastRow}
                      sx={{ minWidth: 150, ...lastRowSx }}
                    >
                      <Tooltip title={studentName} arrow>
                        <Typography noWrap variant='body2' sx={cellTextSx}>
                          {studentName}
                        </Typography>
                      </Tooltip>
                    </TableCellCustom>
                    <TableCellCustom
                      data-label='ชั้นเรียน'
                      id={`record-goodness-group-table-cell-classroom-${id}`}
                      isLastRow={isLastRow}
                      sx={{ minWidth: 160, ...lastRowSx }}
                    >
                      <Tooltip title={classroom?.name} arrow>
                        <Typography noWrap variant='body2' sx={cellTextSx}>
                          {classroom?.name || '-'}
                        </Typography>
                      </Tooltip>
                    </TableCellCustom>
                    <TableCellCustom
                      id={`record-goodness-group-table-cell-action-${id}`}
                      align='center'
                      isLastRow={isLastRow}
                      sx={{ minWidth: 100, ...lastRowSx }}
                    >
                      <Button
                        id={`record-goodness-group-remove-button-${id}`}
                        variant='text'
                        color='error'
                        size='small'
                        onClick={() => handleRemove(id)}
                      >
                        นำรายชื่อออก
                      </Button>
                    </TableCellCustom>
                  </TableRowCustom>
                );
              })
            )}
          </TableBodyCustom>
        </TableCustom>
      </TableContainerCustom>

      <TablePaginationCustom
        id='record-goodness-group-table-pagination'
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

export default GroupStudentTable;
