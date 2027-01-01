import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { GridColDef } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';

import type { DepartmentItem } from '@/hooks/queries/useDepartments';

import DepartmentIcon from '@/components/department-icon';
import SettingsRowActions from '../components/SettingsRowActions';
import StatusCell from '../components/StatusCell';
import { type SettingsEntity, formatThaiDateTime } from '../settings.utils';

export const DEPARTMENT_ENTITY: SettingsEntity = { key: 'department', label: 'แผนก', fullLabel: 'แผนกวิชา' };

const hasLinkedRecords = ({ _count: count }: DepartmentItem) =>
  (count?.teacher ?? 0) + (count?.student ?? 0) + (count?.program ?? 0) + (count?.classroom ?? 0) > 0;

interface DepartmentColumnActions {
  onEdit: (department: DepartmentItem) => void;
  onDelete: (department: DepartmentItem) => void;
}

export const getDepartmentColumns = ({ onEdit, onDelete }: DepartmentColumnActions): GridColDef<DepartmentItem>[] => [
  {
    field: 'name',
    headerName: 'แผนกวิชา',
    flex: 0.3,
    minWidth: 180,
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
        <DepartmentIcon name={row.name} icon={row.icon} />
        <Box sx={{ py: 1.5, width: '100%', minWidth: 0 }}>
          <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.primary', lineHeight: 1.4 }}>
            {row.name || '-'}
          </Typography>
          <Typography variant='caption' sx={{ fontFamily: 'monospace' }}>
            {row.departmentId || '-'}
          </Typography>
        </Box>
      </Box>
    ),
  },
  {
    field: 'headTeacher',
    headerName: 'หัวหน้าแผนก',
    flex: 0.2,
    minWidth: 145,
    sortable: false,
    renderCell: ({ row }) => {
      const head = row.headTeacher;
      const headName = head
        ? [head.user?.account?.firstName, head.user?.account?.lastName].filter(Boolean).join(' ') ||
          head.user?.username ||
          ''
        : '';
      return headName ? (
        <Typography variant='body2' color='text.primary' noWrap>
          {headName}
        </Typography>
      ) : (
        <Typography variant='body2' color='text.disabled'>
          ยังไม่ระบุ
        </Typography>
      );
    },
  },
  {
    field: 'description',
    headerName: 'รายละเอียด',
    flex: 0.28,
    minWidth: 150,
    renderCell: ({ row }) => (
      <Typography
        variant='body2'
        color='text.secondary'
        sx={{
          display: '-webkit-box',
          overflow: 'hidden',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight: 1.5,
        }}
      >
        {row.description || '-'}
      </Typography>
    ),
  },
  {
    field: 'usage',
    headerName: 'การใช้งาน',
    flex: 0.2,
    minWidth: 130,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.6 }}>
        <Typography variant='body2'>สาขา {row._count?.program ?? 0} รายการ</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant='caption' color='text.secondary'>
            {row._count?.classroom ?? 0} ห้อง
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {row._count?.student ?? 0} คน
          </Typography>
        </Box>
      </Box>
    ),
  },
  {
    field: 'status',
    headerName: 'สถานะ',
    flex: 0.12,
    minWidth: 112,
    renderCell: ({ row }) => <StatusCell status={row.status} />,
  },
  {
    field: 'updatedAt',
    headerName: 'อัปเดตล่าสุด',
    flex: 0.18,
    minWidth: 120,
    renderCell: ({ row }) => (
      <Typography variant='body2' color='text.secondary'>
        {formatThaiDateTime(row.updatedAt)}
      </Typography>
    ),
  },
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: ({ row }) => (
      <SettingsRowActions
        entity={DEPARTMENT_ENTITY}
        id={row.id}
        name={row.name}
        isLinked={hasLinkedRecords(row)}
        onEdit={() => onEdit(row)}
        onDelete={() => onDelete(row)}
      />
    ),
  },
];
