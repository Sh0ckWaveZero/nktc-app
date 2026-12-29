import type { GridColDef } from '@mui/x-data-grid';

/** คอลัมน์ ••• ของทุกตาราง อยู่ท้ายสุด กว้างเท่ากัน และชิดขวาเหมือนกัน แต่ละตารางเติมแค่ renderCell */
const ROW_ACTIONS_COLUMN = {
  field: 'actions',
  headerName: 'จัดการ',
  width: 88,
  align: 'right',
  headerAlign: 'right',
  sortable: false,
  filterable: false,
  editable: false,
  hideSortIcons: true,
  disableColumnMenu: true,
} as const satisfies GridColDef;

export default ROW_ACTIONS_COLUMN;
