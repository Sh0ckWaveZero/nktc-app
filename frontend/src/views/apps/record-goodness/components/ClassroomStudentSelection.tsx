import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { DataGrid, type GridColDef, type GridRenderCellParams, type GridRowSelectionModel } from '@mui/x-data-grid';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { getStudentName } from '@/utils/student';

const columns: GridColDef[] = [
  {
    flex: 0.13,
    minWidth: 160,
    field: 'studentId',
    headerName: 'รหัสนักเรียน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: GridRenderCellParams) => {
      const studentId = row?.studentId || row?.student?.studentId || row?.username;
      return (
        <Typography noWrap variant='subtitle2' sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}>
          {studentId}
        </Typography>
      );
    },
  },
  {
    flex: 0.17,
    minWidth: 150,
    field: 'fullName',
    headerName: 'ชื่อ-นามสกุล',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: GridRenderCellParams) => {
      const studentName = getStudentName(row);

      return (
        <Typography noWrap variant='subtitle2' sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}>
          {studentName}
        </Typography>
      );
    },
  },
  {
    flex: 0.15,
    minWidth: 120,
    field: 'classroom',
    headerName: 'ชั้นเรียน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: GridRenderCellParams) => {
      const classroomName = row?.classroom?.name || row?.student?.classroom?.name || '-';

      return (
        <Typography noWrap variant='subtitle2' sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}>
          {classroomName}
        </Typography>
      );
    },
  },
];

interface ClassroomStudentSelectionProps {
  rows: Array<{ id: string }>;
  selectedIds: string[];
  loading: boolean;
  pageSize: number;
  onPageSizeChange: (pageSize: number) => void;
  onSelectionChange: (selection: GridRowSelectionModel) => void;
}

const ClassroomStudentSelection = ({
  rows,
  selectedIds,
  loading,
  pageSize,
  onPageSizeChange,
  onSelectionChange,
}: ClassroomStudentSelectionProps) => (
  <Box id='dialog-classroom-group-content'>
    <Box
      id='dialog-classroom-group-selection-controls'
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 2,
        gap: 2,
      }}
    >
      <Typography
        id='dialog-classroom-group-selection-count'
        variant='body2'
        sx={{
          color: 'text.secondary',
        }}
      >
        เลือกแล้ว {selectedIds.length} คน
      </Typography>
      <Box id='dialog-classroom-group-selection-buttons' sx={{ display: 'flex', gap: 1 }}>
        <Button
          id='dialog-classroom-group-select-all-button'
          size='small'
          variant='outlined'
          color='primary'
          onClick={() => {
            onSelectionChange({ type: 'include', ids: new Set(rows.map((row) => row.id)) });
          }}
          disabled={rows.length === 0}
        >
          เลือกทั้งหมด
        </Button>
        <Button
          id='dialog-classroom-group-clear-selection-button'
          size='small'
          variant='outlined'
          color='secondary'
          onClick={() => {
            onSelectionChange({ type: 'include', ids: new Set() });
          }}
          disabled={selectedIds.length === 0}
        >
          ยกเลิกการเลือก
        </Button>
      </Box>
    </Box>
    <DataGrid
      autoHeight
      checkboxSelection
      columns={columns}
      rows={rows}
      disableColumnMenu
      loading={loading}
      getRowId={(row) => String(row.id)}
      getRowHeight={() => 'auto'}
      paginationModel={{ pageSize: pageSize, page: 0 }}
      pageSizeOptions={[10, 20, 50, 100]}
      onPaginationModelChange={(model) => onPageSizeChange(model.pageSize)}
      rowSelectionModel={{ type: 'include' as const, ids: new Set(selectedIds) }}
      onRowSelectionModelChange={onSelectionChange}
      slots={{
        noRowsOverlay: CustomNoRowsOverlay,
      }}
      slotProps={{
        pagination: {
          labelRowsPerPage: 'แสดง:',
        },
      }}
      sx={{
        minHeight: 300,
        my: 2,
        '& .MuiDataGrid-row': {
          '&:hover': {
            backgroundColor: 'action.hover',
          },
          maxHeight: 'none !important',
        },
        '& .MuiDataGrid-cell': {
          display: 'flex',
          alignItems: 'center',
          lineHeight: 'unset !important',
          maxHeight: 'none !important',
          overflow: 'visible',
          whiteSpace: 'normal',
          wordWrap: 'break-word',
        },
        '& .MuiDataGrid-renderingZone': {
          maxHeight: 'none !important',
        },
      }}
    />
  </Box>
);

export default ClassroomStudentSelection;
