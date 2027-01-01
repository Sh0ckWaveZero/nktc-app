import { DepartmentLabel } from '@/components/department-label';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { GridColDef } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';

import type { ProgramItem } from '@/hooks/queries/useDepartments';

import SettingsRowActions from '../components/SettingsRowActions';
import StatusCell from '../components/StatusCell';
import UpdatedAtCell from '../components/UpdatedAtCell';
import type { SettingsEntity } from '../settings.utils';

export const PROGRAM_ENTITY: SettingsEntity = { key: 'program', label: 'สาขา', fullLabel: 'สาขาวิชา' };

const hasLinkedRecords = ({ _count: count }: ProgramItem) =>
  (count?.student ?? 0) +
    (count?.classroom ?? 0) +
    (count?.teacher ?? 0) +
    (count?.course ?? 0) +
    (count?.levelClassroom ?? 0) >
  0;

interface ProgramColumnActions {
  onEdit: (program: ProgramItem) => void;
  onDelete: (program: ProgramItem) => void;
}

export const getProgramColumns = ({ onEdit, onDelete }: ProgramColumnActions): GridColDef<ProgramItem>[] => [
  {
    field: 'name',
    headerName: 'สาขาวิชา',
    flex: 0.32,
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
          {row.programId || '—'}
        </Typography>
      </Box>
    ),
  },
  {
    field: 'relations',
    headerName: 'แผนก / ระดับ',
    flex: 0.19,
    minWidth: 150,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant='body2'>
          {row.department?.name ? <DepartmentLabel department={row.department} /> : 'ไม่ระบุแผนก'}
        </Typography>
        <Typography variant='caption' color='text.secondary'>
          {row.level?.levelName || 'ไม่ระบุระดับชั้น'}
        </Typography>
      </Box>
    ),
  },
  {
    field: 'usage',
    headerName: 'การใช้งาน',
    flex: 0.17,
    minWidth: 120,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant='body2'>นักเรียน {row._count?.student ?? 0} คน</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant='caption' color='text.secondary'>
            ห้อง {row._count?.classroom ?? 0}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            ครู {row._count?.teacher ?? 0}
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
    minWidth: 120,
    renderCell: ({ row }) => <UpdatedAtCell value={row.updatedAt} />,
  },
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: ({ row }) => (
      <SettingsRowActions
        entity={PROGRAM_ENTITY}
        id={row.id}
        name={row.name}
        isLinked={hasLinkedRecords(row)}
        onEdit={() => onEdit(row)}
        onDelete={() => onDelete(row)}
      />
    ),
  },
];
