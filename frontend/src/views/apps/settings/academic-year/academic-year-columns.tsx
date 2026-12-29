import { Box, Divider, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { parseISO } from 'date-fns';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { ROW_ACTIONS_COLUMN, RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { Check, EyeOutline, PencilOutline } from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import { useMay } from '@/hooks/useMay';
import type { AcademicYear, AcademicYearCounts, AcademicYearManagement } from '@/types/apps/academic-year';

type AcademicYearRow = AcademicYearManagement['years'][number];

interface AcademicYearActions {
  /** ปีที่ผู้ใช้กำลังเปิดดูอยู่ */
  viewedYear: number;
  /** กำลังดูปีเก่า จึงแก้วันเปิดเทอมไม่ได้จนกว่าจะกลับมาปีปัจจุบัน */
  isHistorical: boolean;
  onView: (year: AcademicYear) => void;
  onEditTerms: (year: AcademicYear) => void;
  onActivate: (year: AcademicYear) => void;
}

const STATUS_BADGES = {
  active: { tone: 'success', label: 'กำลังใช้งาน' },
  draft: { tone: 'warning', label: 'รอเปิดใช้' },
  archived: { tone: 'neutral', label: 'ดูย้อนหลัง' },
} as const;
const COUNT_COLUMNS: { key: keyof AcademicYearCounts; label: string }[] = [
  { key: 'attendance', label: 'เข้าแถว' },
  { key: 'activities', label: 'กิจกรรม' },
  { key: 'visits', label: 'เยี่ยมบ้าน' },
  { key: 'goodness', label: 'ความดี' },
  { key: 'badness', label: 'พฤติกรรม' },
];
const ICON_PROPS = { fontSize: 'small', sx: { mr: 2 } } as const;

const formatTermStart = (date: string | undefined) => (date ? formatThaiDate(parseISO(date)) : 'ยังไม่กำหนด');

const AcademicYearRowActions = ({ year, actions }: { year: AcademicYear; actions: AcademicYearActions }) => {
  const mayActivate = useMay('academicYears.update');
  const isDraft = year.status === 'draft';
  const isViewed = actions.viewedYear === year.academicYear;

  return (
    <RowActionsMenu rowId={`academic-year-${year.academicYear}`} label={`ปีการศึกษา ${year.academicYear}`}>
      {!isDraft && (
        <RowActionMenuItem
          id={`view-academic-year-${year.academicYear}`}
          enabled={!isViewed}
          disabledReason='กำลังดูปีนี้อยู่'
          icon={<EyeOutline {...ICON_PROPS} />}
          label='ดูข้อมูลปีนี้'
          onSelect={() => actions.onView(year)}
        />
      )}
      {year.status !== 'archived' && (
        <RowActionMenuItem
          permission='calendar.update'
          id={`edit-academic-year-terms-${year.academicYear}`}
          enabled={!actions.isHistorical}
          disabledReason='กลับไปปีปัจจุบันก่อนจึงแก้ไขได้'
          icon={<PencilOutline {...ICON_PROPS} />}
          label={year.calendar ? 'แก้ไขวันเปิดเทอม' : 'กำหนดวันเปิดเทอม'}
          onSelect={() => actions.onEditTerms(year)}
        />
      )}
      {isDraft && mayActivate && <Divider component='li' role='presentation' sx={{ my: 1 }} />}
      {isDraft && (
        <RowActionMenuItem
          permission='academicYears.update'
          id={`open-activate-academic-year-${year.academicYear}`}
          icon={<Check {...ICON_PROPS} />}
          label='เปิดใช้ปีนี้'
          onSelect={() => actions.onActivate(year)}
        />
      )}
    </RowActionsMenu>
  );
};

export const getAcademicYearColumns = (actions: AcademicYearActions): GridColDef<AcademicYearRow>[] => [
  {
    field: 'academicYear',
    headerName: 'ปีการศึกษา',
    width: 116,
    renderCell: ({ row }) => (
      <Typography sx={{ fontWeight: FONT_WEIGHTS.medium, fontVariantNumeric: 'tabular-nums' }}>
        {row.academicYear}
      </Typography>
    ),
  },
  {
    field: 'status',
    headerName: 'สถานะ',
    width: 140,
    renderCell: ({ row }) => <StatusBadge {...STATUS_BADGES[row.status]} />,
  },
  {
    field: 'calendar',
    headerName: 'วันเปิดภาคเรียน',
    flex: 1,
    minWidth: 190,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ py: 1.5 }}>
        <Typography variant='body2'>เทอม 1 {formatTermStart(row.calendar?.term1Start)}</Typography>{' '}
        {/* การ์ดบนจอแคบเรียงสองเทอมไว้บรรทัดเดียวกัน จึงต้องมีช่องว่างคั่น */}
        <Typography variant='body2'>เทอม 2 {formatTermStart(row.calendar?.term2Start)}</Typography>
      </Box>
    ),
  },
  ...COUNT_COLUMNS.map(({ key, label }): GridColDef<AcademicYearRow> => ({
    field: key,
    headerName: label,
    width: 96,
    align: 'right',
    headerAlign: 'right',
    valueGetter: (_value, row) => row.counts[key],
    valueFormatter: (value: number) => value.toLocaleString('th-TH'),
  })),
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: ({ row }) => <AcademicYearRowActions year={row} actions={actions} />,
  },
];
