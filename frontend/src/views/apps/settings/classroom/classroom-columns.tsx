import { DepartmentLabel } from '@/components/department-label';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { GridColDef } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';

import type { ClassroomItem } from '@/hooks/queries/useClassrooms';

import SettingsRowActions from '../components/SettingsRowActions';
import StatusCell from '../components/StatusCell';
import UpdatedAtCell from '../components/UpdatedAtCell';
import type { SettingsEntity } from '../settings.utils';

export const CLASSROOM_ENTITY: SettingsEntity = { key: 'classroom', label: 'ห้องเรียน', fullLabel: 'ห้องเรียน' };

const hasLinkedRecords = ({ _count: count }: ClassroomItem) =>
  (count?.student ?? 0) +
    (count?.teachers ?? 0) +
    (count?.course ?? 0) +
    (count?.reportCheckIn ?? 0) +
    (count?.activityCheckInReport ?? 0) +
    (count?.levelClassrooms ?? 0) >
  0;

interface ClassroomColumnActions {
  onEdit: (classroom: ClassroomItem) => void;
  onDelete: (classroom: ClassroomItem) => void;
}

export const getClassroomColumns = ({ onEdit, onDelete }: ClassroomColumnActions): GridColDef<ClassroomItem>[] => [
  {
    field: 'name',
    headerName: 'ห้องเรียน',
    flex: 0.31,
    minWidth: 180,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5, width: '100%', minWidth: 0 }}>
        <Typography
          variant='body2'
          sx={{
            fontWeight: 500,
            color: 'text.primary',
            lineHeight: 1.45,
            whiteSpace: 'normal',
            overflowWrap: 'anywhere',
          }}
        >
          {row.name || '-'}
        </Typography>
        <Typography variant='caption' sx={{ fontFamily: 'monospace' }}>
          {row.classroomId || '—'}
        </Typography>
      </Box>
    ),
  },
  {
    field: 'structure',
    headerName: 'แผนก สาขา และระดับ',
    flex: 0.23,
    minWidth: 150,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant='body2'>
          {row.department?.name ? <DepartmentLabel department={row.department} /> : 'ไม่ระบุแผนก'}
        </Typography>
        <Typography variant='caption'>{row.program?.name || 'ไม่ระบุสาขา'}</Typography>
        <Typography variant='caption'>{row.level?.levelName || 'ไม่ระบุระดับ'}</Typography>
      </Box>
    ),
  },
  {
    field: 'usage',
    headerName: 'การใช้งาน',
    flex: 0.18,
    minWidth: 110,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant='body2'>นักเรียน {row._count?.student ?? 0} คน</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant='caption' color='text.secondary'>
            ครู {row._count?.teachers ?? 0}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            วิชา {row._count?.course ?? 0}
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
    flex: 0.14,
    minWidth: 116,
    renderCell: ({ row }) => <UpdatedAtCell value={row.updatedAt} />,
  },
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: ({ row }) => (
      <SettingsRowActions
        entity={CLASSROOM_ENTITY}
        id={row.id}
        name={row.name}
        isLinked={hasLinkedRecords(row)}
        onEdit={() => onEdit(row)}
        onDelete={() => onDelete(row)}
      />
    ),
  },
];
