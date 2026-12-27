// ** MUI Imports
import { Theme } from '@mui/material/styles';
import type { GridLocaleText } from '@mui/x-data-grid';
import { CONTROL_DENSITY } from '../tokens';

/** localeText ที่ส่งผ่าน prop จะแทนค่าจาก theme ทั้งก้อน grid ที่ตั้ง localeText เองจึงต้อง spread ค่านี้ด้วย */
export const THAI_GRID_PAGINATION: Partial<GridLocaleText> = {
  noRowsLabel: 'ไม่พบข้อมูล',
  paginationRowsPerPage: 'แถวต่อหน้า',
  paginationDisplayedRows: ({ from, to, count }) =>
    `${from}-${to} จาก ${count === -1 ? `มากกว่า ${to}` : count.toLocaleString('th-TH')}`,
};

const DataGrid = (theme: Theme) => {
  return {
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 0,
          color: theme.palette.text.primary,
          '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
            outline: 'none',
          },
        },
        toolbarContainer: {
          paddingRight: `${theme.spacing(2)} !important`,
          paddingLeft: `${theme.spacing(2)} !important`,
        },
        columnHeaders: {
          maxHeight: `${CONTROL_DENSITY.table.header}px !important`,
          minHeight: `${CONTROL_DENSITY.table.header}px !important`,
          lineHeight: '24px !important',
          backgroundColor: theme.palette.customColors.tableHeaderBg,
        },
        columnHeader: {
          height: CONTROL_DENSITY.table.header,
          '&:not(.MuiDataGrid-columnHeaderCheckbox)': {
            padding: theme.spacing(2),
            '&:first-of-type': {
              paddingLeft: theme.spacing(3),
            },
          },
          '&:last-of-type': {
            paddingRight: theme.spacing(3),
          },
        },
        columnHeaderCheckbox: {
          maxWidth: '58px !important',
          minWidth: '58px !important',
        },
        columnHeaderTitleContainer: {
          padding: 0,
        },
        columnHeaderTitle: {
          fontWeight: 600,
          fontSize: '0.75rem',
          letterSpacing: '0.17px',
          textTransform: 'uppercase',
        },
        columnSeparator: {
          color: theme.palette.divider,
        },
        virtualScroller: {
          marginTop: '0px !important',
        },
        virtualScrollerRenderZone: {
          // Rows using getRowHeight 'auto' must be free to grow with their content.
          '& .MuiDataGrid-row:not(.MuiDataGrid-row--dynamicHeight)': {
            maxHeight: `${CONTROL_DENSITY.table.row}px !important`,
            minHeight: `${CONTROL_DENSITY.table.row}px !important`,
          },
        },
        row: {
          '&:last-child': {
            '& .MuiDataGrid-cell': {
              borderBottom: 0,
            },
          },
        },
        cell: {
          maxHeight: `${CONTROL_DENSITY.table.row}px !important`,
          minHeight: `${CONTROL_DENSITY.table.row}px !important`,
          lineHeight: '20px !important',
          borderColor: theme.palette.divider,
          '&:not(.MuiDataGrid-cellCheckbox)': {
            padding: theme.spacing(2),
            '&:first-of-type': {
              paddingLeft: theme.spacing(3),
            },
          },
          '&:last-of-type': {
            paddingRight: theme.spacing(3),
          },
          '&:focus, &:focus-within': {
            outline: 'none',
          },
        },
        cellCheckbox: {
          maxWidth: '58px !important',
          minWidth: '58px !important',
        },
        editInputCell: {
          padding: 0,
          color: theme.palette.text.primary,
          '& .MuiInputBase-input': {
            padding: 0,
          },
        },
        footerContainer: {
          minHeight: `${CONTROL_DENSITY.table.footer}px !important`,
          borderTop: `1px solid ${theme.palette.divider}`,
          '& .MuiTablePagination-toolbar': {
            minHeight: `${CONTROL_DENSITY.table.footer}px !important`,
          },
          '& .MuiTablePagination-displayedRows, & .MuiTablePagination-selectLabel': {
            color: theme.palette.text.primary,
          },
        },
      },
      defaultProps: {
        rowHeight: CONTROL_DENSITY.table.row,
        headerHeight: CONTROL_DENSITY.table.header,
        localeText: THAI_GRID_PAGINATION,
      },
    },
  };
};

export default DataGrid;
