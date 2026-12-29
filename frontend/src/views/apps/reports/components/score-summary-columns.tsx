import StudentProfileLink from '@/components/StudentProfileLink';
import { Box, Stack, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import ReportDetailRowAction from '@/views/apps/reports/components/ReportDetailRowAction';
import CustomAvatar from '@/@core/components/mui/avatar';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

export interface ScoreSummaryItem {
  id: string;
  rank: number;
  studentCode: string;
  fullName: string;
  classroomName: string;
  recordCount: number;
  score: number;
}

interface ScoreSummaryColumnsOptions<Row> {
  idPrefix: string;
  tone: 'success' | 'error';
  toItem: (row: Row) => ScoreSummaryItem;
  onOpenDetail: (row: Row) => void;
}

const HIGHLIGHTED_RANKS = 3;
const COLUMN_BASE = { editable: false, sortable: false, hideSortIcons: true } as const;

/** คอลัมน์ร่วมของหน้าจัดอันดับคะแนนรายนักเรียน (ความดีและความประพฤติ) */
export const getScoreSummaryColumns = <Row,>({
  idPrefix,
  tone,
  toItem,
  onOpenDetail,
}: ScoreSummaryColumnsOptions<Row>): GridColDef[] => [
  {
    ...COLUMN_BASE,
    width: 88,
    field: 'rank',
    headerName: 'อันดับ',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => {
      const { rank } = toItem(row);

      return (
        <CustomAvatar
          skin='light'
          color={rank <= HIGHLIGHTED_RANKS ? tone : 'secondary'}
          sx={{
            width: 32,
            height: 32,
            fontSize: TYPE_SCALE.body.size,
            fontWeight: FONT_WEIGHTS.semibold,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {rank}
        </CustomAvatar>
      );
    },
  },
  {
    ...COLUMN_BASE,
    flex: 1.4,
    minWidth: 200,
    field: 'fullName',
    headerName: 'นักเรียน',
    renderCell: ({ row }) => {
      const { fullName, studentCode } = toItem(row);

      return (
        <StudentProfileLink studentKey={toItem(row).id}>
          <Stack sx={{ minWidth: 0, py: 2 }}>
            <Typography data-student-name component='span' sx={{ fontWeight: FONT_WEIGHTS.medium }}>
              {fullName || '-'}
            </Typography>
            <Typography component='span' variant='caption' sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {studentCode}
            </Typography>
          </Stack>
        </StudentProfileLink>
      );
    },
  },
  {
    ...COLUMN_BASE,
    flex: 1,
    minWidth: 150,
    field: 'classroomName',
    headerName: 'ชั้นเรียน',
    renderCell: ({ row }) => toItem(row).classroomName || '-',
  },
  {
    ...COLUMN_BASE,
    width: 120,
    field: 'recordCount',
    headerName: 'จำนวนบันทึก',
    align: 'right',
    headerAlign: 'right',
    renderCell: ({ row }) => `${toItem(row).recordCount.toLocaleString('th-TH')} ครั้ง`,
  },
  {
    ...COLUMN_BASE,
    width: 150,
    field: 'score',
    headerName: 'คะแนนรวม',
    align: 'right',
    headerAlign: 'right',
    renderCell: ({ row }) => (
      <Box component='span' sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 1 }}>
        <Typography
          component='span'
          variant='h5'
          sx={{ color: `${tone}.text`, fontWeight: FONT_WEIGHTS.semibold, fontVariantNumeric: 'tabular-nums' }}
        >
          {toItem(row).score.toLocaleString('th-TH')}
        </Typography>
        <Typography component='span' variant='caption'>
          คะแนน
        </Typography>
      </Box>
    ),
  },
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: ({ row }) => (
      <ReportDetailRowAction
        id={`${idPrefix}-detail-button-${toItem(row).id}`}
        studentName={toItem(row).fullName}
        onOpenDetail={() => onOpenDetail(row)}
      />
    ),
  },
];
