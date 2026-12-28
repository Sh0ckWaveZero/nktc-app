import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { GridColDef } from '@mui/x-data-grid';
import AppListDataGrid from '@/@core/components/data-grid/AppListDataGrid';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import TableHeader from '@/views/apps/visit/list/TableHeader';
import { type TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { type ClassroomOption, type VisitStatusFilter } from '@/views/apps/visit/list/hooks/use-visit-list';

export interface VisitListTableProps {
  classroomOptions: ClassroomOption[];
  selectedClassroomId: string | null;
  searchValue: string;
  visitStatusFilter: VisitStatusFilter;
  filteredRows: TeacherVisitStudentRow[];
  columns: GridColDef<TeacherVisitStudentRow>[];
  isGridLoading: boolean;
  onClassroomChange: (value: ClassroomOption | null) => void;
  onSearchChange: (value: string) => void;
  onVisitStatusChange: (value: VisitStatusFilter) => void;
}

/** ตัวกรองหน้าและตารางรายชื่อนักเรียนที่อยู่ในความดูแล (visit list toolbar and grid) */
const VisitListTable = ({
  classroomOptions,
  selectedClassroomId,
  searchValue,
  visitStatusFilter,
  filteredRows,
  columns,
  isGridLoading,
  onClassroomChange,
  onSearchChange,
  onVisitStatusChange,
}: VisitListTableProps) => {
  const theme = useTheme();
  const isTabletDown = useMediaQuery(theme.breakpoints.down('lg'));

  return (
    <>
      <TableHeader
        classroomOptions={classroomOptions}
        selectedClassroomId={selectedClassroomId}
        searchValue={searchValue}
        visitStatusFilter={visitStatusFilter}
        onClassroomChange={onClassroomChange}
        onSearchChange={onSearchChange}
        onVisitStatusChange={onVisitStatusChange}
      />

      <Box id='visit-list-datagrid-container' sx={{ px: { xs: 1.5, sm: 2.5, lg: 3 }, pb: { xs: 2.5, sm: 3.5 } }}>
        <AppListDataGrid
          autoHeight
          rows={filteredRows}
          columns={columns as GridColDef[]}
          loading={isGridLoading}
          disableRowSelectionOnClick
          disableColumnMenu
          getRowHeight={() => 'auto'}
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: {
              paginationModel: { pageSize: isTabletDown ? 10 : 25, page: 0 },
            },
          }}
          slots={{
            noRowsOverlay: CustomNoRowsOverlay,
          }}
          localeText={{
            ...THAI_GRID_PAGINATION,
            noRowsLabel: 'ไม่พบข้อมูลนักเรียนที่อยู่ในความดูแล',
          }}
          sx={{
            '& .MuiDataGrid-main': { minHeight: 420 },
            '& .MuiDataGrid-cell': { px: isTabletDown ? 1.5 : 2.5, py: 1.75 },
            '& .MuiDataGrid-columnHeader': { px: isTabletDown ? 1.5 : 2.5 },
          }}
        />
      </Box>
    </>
  );
};

export default VisitListTable;
