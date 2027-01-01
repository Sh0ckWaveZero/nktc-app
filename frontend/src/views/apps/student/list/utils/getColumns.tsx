import Typography from '@mui/material/Typography';
import type { GridColDef } from '@mui/x-data-grid';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';

import StudentNameCell from '@/views/apps/student/list/components/StudentNameCell';
import { getEducationStatus } from '@/views/apps/student/utils/student-education-status';
import StudentRowActions, {
  type StudentRowActionHandlers,
} from '@/views/apps/student/list/components/StudentRowActions';
import type { StudentListRow } from '@/views/apps/student/list/types';

interface GetColumnsParams extends StudentRowActionHandlers {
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
    minWidth: 240,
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
          -
        </Typography>
      ),
  },
  {
    width: 160,
    field: 'studentStatus',
    headerName: 'สถานะ',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }) => <StatusBadge {...getEducationStatus(row as StudentListRow)} />,
  },
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: ({ row }) => <StudentRowActions row={row} {...params} />,
  },
];
