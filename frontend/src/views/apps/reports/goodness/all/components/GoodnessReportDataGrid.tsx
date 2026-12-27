import { Box } from '@mui/material';
import { GridColDef } from '@mui/x-data-grid';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';

interface GoodnessReportDataGridProps {
  columns: GridColDef[];
  rows: any[];
  loading: boolean;
  pageSize: number;
  isTablet: boolean;
  getRowId: (row: any) => string;
}

export const GoodnessReportDataGrid = ({
  columns,
  rows,
  loading,
  pageSize,
  isTablet,
  getRowId,
}: GoodnessReportDataGridProps) => {
  return (
    <Box
      id='goodness-report-datagrid-section'
      sx={{
        flex: 1,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 3,
      }}
    >
      <AppDataGrid
        autoHeight
        getRowHeight={() => 'auto'}
        columns={columns}
        rows={rows || []}
        disableColumnMenu
        disableRowSelectionOnClick
        loading={loading}
        getRowId={getRowId}
        slots={{
          noRowsOverlay: CustomNoRowsOverlay,
        }}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: Math.max(pageSize, 10),
              page: 0,
            },
          },
        }}
        pageSizeOptions={[10, 20, 50, 100]}
        sx={{ '--DataGrid-overlayHeight': '180px' }}
      />
    </Box>
  );
};
