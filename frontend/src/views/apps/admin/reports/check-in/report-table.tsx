import { Box, ButtonBase, Card, Typography, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { GridColDef } from '@mui/x-data-grid';

import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { ChevronDown } from '@/@core/components/icon/lucide';
import { APP_BAR_HEIGHT } from '@/@core/theme/tokens';
import type { CheckInClassroom } from '@/types/apps/reportCheckIn';
import { AttendanceGroup, AttendanceRow, RowLabel, StatusCell } from './attendance-row';
import { numberFormat, type EntrySelection } from './report-config';
import type { AttendanceReportState } from './use-attendance-report';

interface ReportTableProps {
  report: AttendanceReportState;
  onSelect: (selection: EntrySelection) => void;
}

/** จำนวนแถวต่อหน้าสูงสุดที่ DataGrid รุ่นฟรีรองรับ */
const PAGE_SIZE = 100;

const roomLabel = (room: CheckInClassroom): string =>
  room.name?.replace(/^(.*?\d+\/\d+)-/, '$1 ') || room.department?.name || 'ไม่ระบุห้อง';

const sumOf = (rooms: CheckInClassroom[], key: 'total' | 'present' | 'absent' | 'leave' | 'late' | 'internship') =>
  rooms.reduce((sum, room) => sum + room[key], 0);

interface ReportRow {
  id: string;
  /** 0 ชั้นปี, 1 แผนก, 2 ห้องเรียน */
  depth: 0 | 1 | 2;
  label: string;
  rooms: CheckInClassroom[];
  classroom?: CheckInClassroom;
}

/** เรียงกลุ่มที่เปิดอยู่เป็นแถวเดียวกันทั้งหมด เพราะ DataGrid รุ่นฟรีไม่มีแถวซ้อนชั้น */
const toRows = ({ visible, openLevels }: AttendanceReportState['view']): ReportRow[] =>
  visible.flatMap(({ level, group, sections }) => [
    { id: level, depth: 0 as const, label: level, rooms: group },
    ...(openLevels.has(level)
      ? sections.flatMap((section) => [
          { id: section.key, depth: 1 as const, label: section.name, rooms: section.rooms },
          ...(openLevels.has(section.key)
            ? section.rooms.map((room) => ({
                id: `room:${room.id}`,
                depth: 2 as const,
                label: roomLabel(room),
                rooms: [room],
                classroom: room,
              }))
            : []),
        ])
      : []),
  ]);

const ReportGrid = ({ report, onSelect }: ReportTableProps) => {
  const { isActivity, unit, statuses, showPercent, toggleLevel } = report;
  const { openLevels } = report.view;
  const rows = toRows(report.view);
  const columns: GridColDef<ReportRow>[] = [
    {
      field: 'label',
      headerName: 'ชั้นปี / แผนก / ห้องเรียน',
      flex: 2.6,
      minWidth: 215,
      sortable: false,
      renderCell: ({ row }) => {
        const isGroup = row.depth < 2;
        const content = (
          <RowLabel
            label={row.label}
            rooms={row.rooms}
            classroom={row.classroom}
            unit={unit}
            isActivity={isActivity}
            isGroup={isGroup}
          />
        );
        if (!isGroup) return <Box sx={{ py: 2.5, pl: 13 }}>{content}</Box>;

        const isOpen = openLevels.has(row.id);
        return (
          <ButtonBase
            id={`attendance-report-toggle-${row.id}`}
            aria-expanded={isOpen}
            onClick={(event) => {
              // แถวเองก็กดได้ ถ้าไม่หยุดตรงนี้จะเปิดแล้วปิดทันที
              event.stopPropagation();
              toggleLevel(row.id);
            }}
            sx={{
              width: '100%',
              justifyContent: 'flex-start',
              gap: 2,
              py: 2.5,
              pl: row.depth * 5,
              textAlign: 'start',
              '& > svg': { flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none' },
            }}
          >
            <ChevronDown fontSize='small' />
            {content}
          </ButtonBase>
        );
      },
    },
    {
      field: 'total',
      headerName: `รวม (${unit})`,
      flex: 1,
      minWidth: 72,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: ({ row }) => {
        const total = sumOf(row.rooms, 'total');
        return <Typography sx={{ fontWeight: 600 }}>{total > 0 ? numberFormat.format(total) : null}</Typography>;
      },
    },
    ...statuses.map(([key, title]): GridColDef<ReportRow> => ({
      field: key,
      headerName: title,
      flex: 1,
      minWidth: 72,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: ({ row }) => (
        <Box sx={{ width: '100%' }}>
          <StatusCell
            status={key}
            title={title}
            count={sumOf(row.rooms, key)}
            total={sumOf(row.rooms, 'total')}
            label={row.label}
            unit={unit}
            showPercent={showPercent}
            classroom={row.classroom}
            onSelect={onSelect}
          />
        </Box>
      ),
    })),
  ];

  return (
    // ความสูงที่จำกัดไว้ทำให้หัวตารางค้างอยู่ด้านบนตอนเลื่อนดูห้องที่กางออก
    <Box
      sx={{ display: 'flex', flexDirection: 'column', maxHeight: `calc(100dvh - ${APP_BAR_HEIGHT.desktop}px - 48px)` }}
    >
      <AppDataGrid
        rows={rows}
        columns={columns}
        initialState={{ pagination: { paginationModel: { page: 0, pageSize: PAGE_SIZE } } }}
        pageSizeOptions={[PAGE_SIZE]}
        hideFooter={rows.length <= PAGE_SIZE}
        onRowClick={({ row }) => {
          if (row.depth < 2) toggleLevel(row.id);
        }}
        getRowClassName={({ row }) => `report-depth-${row.depth}`}
        sx={{
          fontVariantNumeric: 'tabular-nums',
          '& .report-depth-0': { bgcolor: 'action.selected' },
          '& .report-depth-0, & .report-depth-1': { cursor: 'pointer' },
        }}
      />
    </Box>
  );
};

/** จอแคบใช้กลุ่มพับได้ เพราะการ์ดของตารางกลางแสดงชั้นซ้อนไม่ได้ */
const ReportGroups = ({ report, onSelect }: ReportTableProps) => {
  const { isActivity, unit, showPercent, toggleLevel } = report;
  const { visible, openLevels } = report.view;
  return (
    <Card sx={{ overflow: 'hidden', '& > details:first-of-type': { borderTop: 0 } }}>
      {visible.map(({ level, group, sections }) => (
        <AttendanceGroup
          key={level}
          label={level}
          rooms={group}
          unit={unit}
          isActivity={isActivity}
          showPercent={showPercent}
          open={openLevels.has(level)}
          onToggle={() => toggleLevel(level)}
        >
          {sections.map((section) => (
            <AttendanceGroup
              key={section.key}
              label={section.name}
              rooms={section.rooms}
              unit={unit}
              isActivity={isActivity}
              showPercent={showPercent}
              open={openLevels.has(section.key)}
              onToggle={() => toggleLevel(section.key)}
              nested
            >
              {section.rooms.map((room) => (
                <Box
                  key={room.id}
                  sx={{ borderTop: 1, borderColor: 'divider', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <AttendanceRow
                    unit={unit}
                    isActivity={isActivity}
                    showPercent={showPercent}
                    label={roomLabel(room)}
                    rooms={[room]}
                    classroom={room}
                    onSelect={onSelect}
                  />
                </Box>
              ))}
            </AttendanceGroup>
          ))}
        </AttendanceGroup>
      ))}
    </Card>
  );
};

/** ตารางแยกชั้นปี แผนก และห้องเรียน */
const ReportTable = (props: ReportTableProps) => {
  const isCompact = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'), { noSsr: true });
  return isCompact ? <ReportGroups {...props} /> : <ReportGrid {...props} />;
};

export default ReportTable;
