import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { GridColDef } from '@mui/x-data-grid';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import TableHeader from '@/views/apps/visit/list/TableHeader';
import { type TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { type ClassroomOption, type VisitStatusFilter } from '@/views/apps/visit/list/hooks/use-visit-list';

export interface VisitListTableProps {
  classroomOptions: ClassroomOption[];
  selectedClassroomIds: string[];
  searchValue: string;
  statusCounts: Record<VisitStatusFilter, number>;
  visitStatusFilter: VisitStatusFilter;
  filteredRows: TeacherVisitStudentRow[];
  columns: GridColDef<TeacherVisitStudentRow>[];
  isGridLoading: boolean;
  onClassroomChange: (value: string[]) => void;
  onSearchChange: (value: string) => void;
  onVisitStatusChange: (value: VisitStatusFilter) => void;
}

/** ตัวกรองหน้าและตารางรายชื่อนักเรียนที่อยู่ในความดูแล (visit list toolbar and grid) */
const VisitListTable = ({
  classroomOptions,
  selectedClassroomIds,
  searchValue,
  statusCounts,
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
        selectedClassroomIds={selectedClassroomIds}
        searchValue={searchValue}
        statusCounts={statusCounts}
        visitStatusFilter={visitStatusFilter}
        onClassroomChange={onClassroomChange}
        onSearchChange={onSearchChange}
        onVisitStatusChange={onVisitStatusChange}
      />

      <AppDataGrid
        autoHeight
        rows={filteredRows}
        columns={columns as GridColDef[]}
        loading={isGridLoading}
        initialState={{
          pagination: {
            paginationModel: { pageSize: isTabletDown ? 10 : 25, page: 0 },
          },
        }}
        localeText={{
          ...THAI_GRID_PAGINATION,
          noRowsLabel: 'ไม่พบข้อมูลนักเรียนที่อยู่ในความดูแล',
        }}
        card={{ title: 'fullName', subtitle: [], trailing: 'visitStatus' }}
        sx={{ '& .MuiDataGrid-main': { minHeight: 420 } }}
      />
    </>
  );
};

export default VisitListTable;
