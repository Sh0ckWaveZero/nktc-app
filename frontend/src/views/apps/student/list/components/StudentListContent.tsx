import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import type { StudentListRow } from '@/views/apps/student/list/types';
import type { getColumns } from '@/views/apps/student/list/utils/getColumns';

interface StudentListContentProps {
  students: StudentListRow[];
  columns: ReturnType<typeof getColumns>;
  isLoading: boolean;
  isLoadingClassroom: boolean;
  hasClassrooms: boolean;
  isClassroomError: boolean;
  isStudentError: boolean;
  hasFilter: boolean;
  pageSize: number;
  onPaginationModelChange: (model: { pageSize: number; page: number }) => void;
  onRetry: () => void;
}

const StudentListContent = ({
  students,
  columns,
  isLoading,
  isLoadingClassroom,
  hasClassrooms,
  isClassroomError,
  isStudentError,
  hasFilter,
  pageSize,
  onPaginationModelChange,
  onRetry,
}: StudentListContentProps) => {
  if (isClassroomError || isStudentError) {
    const errorMessage = isClassroomError ? 'โหลดรายการห้องเรียนไม่สำเร็จ' : 'โหลดรายชื่อนักเรียนไม่สำเร็จ';

    return (
      <Box id='student-list-data-grid'>
        <Alert
          severity='error'
          action={
            <Button color='inherit' size='small' onClick={onRetry}>
              ลองอีกครั้ง
            </Button>
          }
        >
          {errorMessage}
        </Alert>
      </Box>
    );
  }

  if (!isLoadingClassroom && !hasClassrooms) {
    return (
      <Box id='student-list-data-grid'>
        <Alert severity='info'>ยังไม่มีห้องเรียนในระบบ กรุณาเพิ่มห้องเรียนก่อนจัดการรายชื่อนักเรียน</Alert>
      </Box>
    );
  }

  const noRowsLabel = hasFilter
    ? 'ไม่พบนักเรียนที่ตรงกับเงื่อนไข ลองเปลี่ยนคำค้นหาหรือล้างตัวกรอง'
    : 'ยังไม่มีนักเรียนในห้องเรียนนี้';

  return (
    <Box id='student-list-data-grid'>
      <AppDataGrid
        fillHeight
        rows={students}
        columns={columns}
        loading={isLoading}
        initialState={{
          pagination: {
            paginationModel: { pageSize, page: 0 },
          },
        }}
        onPaginationModelChange={onPaginationModelChange}
        localeText={{
          ...THAI_GRID_PAGINATION,
          noRowsLabel,
        }}
      />
    </Box>
  );
};

export default StudentListContent;
