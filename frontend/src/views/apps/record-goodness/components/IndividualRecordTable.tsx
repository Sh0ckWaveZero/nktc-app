import StudentProfileLink from '@/components/StudentProfileLink';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN, RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { PencilLine } from '@/@core/components/icon/lucide';
import RenderAvatar from '@/@core/components/avatar';
import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import { getStudentName } from '@/utils/student';
import type { BehaviorRecordEntry, IndividualRecordStudent } from '@/views/apps/record-goodness/types';

interface IndividualRecordTableProps {
  idPrefix: string;
  recordKey: 'badnessIndividual' | 'goodnessIndividual';
  latestLabel: string;
  actionLabel: string;
  students: IndividualRecordStudent[];
  loading: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onRecord: (row: IndividualRecordStudent) => void;
}

const COLUMN_BASE = { sortable: false, hideSortIcons: true } as const;

const formatLatestRecord = (records?: BehaviorRecordEntry[] | null) => {
  const createdAt = records?.[0]?.createdAt;
  if (!createdAt) return '-';

  return new Date(createdAt).toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Bangkok',
  });
};

const StudentCell = ({ row }: { row: IndividualRecordStudent }) => {
  const account = row.user?.account;

  return (
    <StudentProfileLink studentKey={row.id}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, py: 1.5 }}>
        <RenderAvatar row={{ ...row, account }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography data-student-name sx={{ fontSize: TYPE_SCALE.body.size, fontWeight: FONT_WEIGHTS.medium }}>
            {`${account?.title ?? ''}${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim()}
          </Typography>
          <Typography variant='caption'>@{row.user?.username}</Typography>
        </Box>
      </Box>
    </StudentProfileLink>
  );
};

const NoStudents = () => <TableEmptyState text='ไม่พบข้อมูลนักเรียน' />;

const IndividualRecordTable = ({
  idPrefix,
  recordKey,
  latestLabel,
  actionLabel,
  students,
  loading,
  paginationModel,
  onPaginationModelChange,
  onRecord,
}: IndividualRecordTableProps) => {
  const columns: GridColDef<IndividualRecordStudent>[] = [
    {
      ...COLUMN_BASE,
      field: 'fullName',
      headerName: 'ชื่อ-นามสกุล',
      flex: 1.2,
      minWidth: 230,
      renderCell: ({ row }) => <StudentCell row={row} />,
    },
    {
      ...COLUMN_BASE,
      field: 'classroom',
      headerName: 'ชั้นเรียน',
      flex: 1.2,
      minWidth: 220,
      valueGetter: (_value, row) => row.classroom?.name || '-',
    },
    {
      ...COLUMN_BASE,
      field: 'latest',
      headerName: latestLabel,
      flex: 1,
      minWidth: 200,
      valueGetter: (_value, row) => formatLatestRecord(row[recordKey]),
    },
    {
      ...ROW_ACTIONS_COLUMN,
      renderCell: ({ row }) => (
        <RowActionsMenu rowId={`${idPrefix}-${row.id}`} label={getStudentName(row)}>
          <RowActionMenuItem
            id={`${idPrefix}-open-dialog-button-${row.id}`}
            icon={<PencilLine fontSize='small' sx={{ mr: 2 }} />}
            label={actionLabel}
            onSelect={() => onRecord(row)}
          />
        </RowActionsMenu>
      ),
    },
  ];

  return (
    <AppDataGrid
      rows={students}
      columns={columns as GridColDef[]}
      loading={loading}
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      slots={{ noRowsOverlay: NoStudents }}
      // บันทึกคือสิ่งที่มาทำในหน้านี้ ••• จึงอยู่บนการ์ดเลย ไม่ต้องเปิดรายละเอียดก่อน
      card={{ trailing: 'actions' }}
    />
  );
};

export default IndividualRecordTable;
