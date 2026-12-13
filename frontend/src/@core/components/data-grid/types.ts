import type { TablePaginationProps } from '@mui/material/TablePagination';

// v8 ส่ง prop ของแถบแบ่งหน้าผ่าน slotProps.basePagination แต่ยังไม่ประกาศ prop ด้านข้อความไว้ จึงเพิ่มให้ตรงกับ TablePagination
declare module '@mui/x-data-grid' {
  interface BasePaginationPropsOverrides {
    getItemAriaLabel?: TablePaginationProps['getItemAriaLabel'];
    labelDisplayedRows?: TablePaginationProps['labelDisplayedRows'];
    labelRowsPerPage?: TablePaginationProps['labelRowsPerPage'];
  }
}
