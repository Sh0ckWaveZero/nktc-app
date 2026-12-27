import Typography from '@mui/material/Typography';
import type { GridColDef } from '@mui/x-data-grid';

import StudentNameCell from '@/views/apps/student/list/components/StudentNameCell';
import StudentRowActions, {
  type StudentRowActionHandlers,
} from '@/views/apps/student/list/components/StudentRowActions';

interface GetColumnsParams extends StudentRowActionHandlers {
  isAdmin: boolean;
  currentClassroomId: string | null;
}

export const getColumns = (params: GetColumnsParams): GridColDef[] => [
  {
    flex: 0.25,
    minWidth: 230,
    field: 'fullName',
    headerName: 'ชื่อ-นามสกุล',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }) => <StudentNameCell row={row} />,
  },
  {
    flex: 0.3,
    field: 'classroom',
    minWidth: 300,
    headerName: 'ชั้นเรียน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }) =>
      row.classroom?.name ? (
        <Typography noWrap variant='body2'>
          {row.classroom.name}
        </Typography>
      ) : (
        <Typography variant='body2' sx={{ color: 'text.disabled' }}>
          —
        </Typography>
      ),
  },
  {
    flex: 0.24,
    minWidth: 220,
    field: 'actions',
    headerName: 'การดำเนินการ',
    sortable: false,
    filterable: false,
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => <StudentRowActions row={row} {...params} />,
  },
];
