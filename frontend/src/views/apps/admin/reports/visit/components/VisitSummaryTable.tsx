import { Box, LinearProgress, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { AdminVisitSummaryRow } from '@/hooks/queries/useVisits';
import {
  formatStudentProgress,
  formatVisitDate,
  getRecordedAt,
  getVisitPercent,
  isVisitComplete,
} from '../visit-report.utils';

interface VisitSummaryTableProps {
  rows: AdminVisitSummaryRow[];
  hasRecords: boolean;
  loading: boolean;
}

const columns: GridColDef<AdminVisitSummaryRow>[] = [
  {
    field: 'teacherName',
    headerName: 'ครู',
    flex: 1.4,
    minWidth: 200,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5 }}>
        <Typography sx={{ fontWeight: FONT_WEIGHTS.medium }}>{row.teacherName}</Typography>
        <Typography variant='caption'>{row.departmentName}</Typography>
      </Box>
    ),
  },
  { field: 'classroomName', headerName: 'ห้องเรียน', flex: 1, minWidth: 160 },
  {
    field: 'progress',
    headerName: 'นักเรียนที่บันทึกแล้ว',
    flex: 1,
    minWidth: 200,
    valueGetter: (_value, row) => getVisitPercent(row),
    renderCell: ({ row }) => (
      <Box sx={{ width: '100%', minWidth: 88, maxWidth: 220 }}>
        <Typography component='span' variant='body2' sx={{ color: 'text.primary' }}>
          {formatStudentProgress(row.recordedStudentCount, row.studentCount)}
        </Typography>
        <LinearProgress
          aria-hidden
          variant='determinate'
          color={isVisitComplete(row) ? 'success' : 'warning'}
          value={getVisitPercent(row)}
          sx={{
            mt: 1,
            height: 6,
            borderRadius: SHAPE_TOKENS.full,
            '&&&': { backgroundColor: 'action.hover' },
            '& .MuiLinearProgress-bar': { borderRadius: SHAPE_TOKENS.full },
          }}
        />
      </Box>
    ),
  },
  {
    field: 'latestRecordedAt',
    headerName: 'วันที่บันทึกล่าสุด',
    width: 180,
    align: 'right',
    headerAlign: 'right',
    valueGetter: (_value, row) => getRecordedAt(row),
    valueFormatter: (value: string) => formatVisitDate(value),
  },
];

const NoMatches = () => <TableEmptyState text='ไม่พบรายการตามเงื่อนไขที่เลือก' />;
const NoRecords = () => <TableEmptyState text='ยังไม่มีข้อมูลรายงานการเยี่ยมบ้าน' />;

const VisitSummaryTable = ({ rows, hasRecords, loading }: VisitSummaryTableProps) => (
  <AppDataGrid
    fillHeight
    aria-label='ความคืบหน้าการเยี่ยมบ้านรายครู'
    rows={rows}
    columns={columns as GridColDef[]}
    loading={loading}
    initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
    slots={{ noRowsOverlay: hasRecords ? NoMatches : NoRecords }}
    card={{ trailing: 'progress' }}
  />
);

export default VisitSummaryTable;
