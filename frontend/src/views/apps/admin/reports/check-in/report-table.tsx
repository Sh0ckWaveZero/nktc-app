import { Box, Typography } from '@mui/material';

import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import { AttendanceGroup, AttendanceRow } from './attendance-row';
import { rowStyle, type EntrySelection } from './report-config';
import type { AttendanceReportState } from './use-attendance-report';

interface ReportTableProps {
  report: AttendanceReportState;
  onSelect: (selection: EntrySelection) => void;
}

/** ตารางแยกชั้นปี แผนก และห้องเรียน */
const ReportTable = ({ report, onSelect }: ReportTableProps) => {
  const { isActivity, unit, statuses, showPercent, toggleLevel } = report;
  const { visible, openLevels } = report.view;
  return (
    <>
      <Box
        sx={{
          ...rowStyle(isActivity),
          display: { xs: 'none', md: 'grid' },
          py: 3,
          bgcolor: 'customColors.tableHeaderBg',
          borderRadius: 'var(--shape-surface, 8px) var(--shape-surface, 8px) 0 0',
          position: 'sticky',
          top: 'var(--navbar-height, 64px)',
          zIndex: 2,
          borderBottom: 1,
          borderColor: 'divider',
          '& .MuiTypography-root': {
            color: 'text.primary',
            fontSize: TYPE_SCALE.label.size,
            fontWeight: FONT_WEIGHTS.medium,
          },
        }}
      >
        <Typography variant='body2' sx={{ pl: 1 }}>
          ชั้นปี / แผนก / ห้องเรียน
        </Typography>
        <Typography align='center' variant='body2'>
          รวม ({unit})
        </Typography>
        {statuses.map(([key, title]) => (
          <Typography key={key} variant='body2' align='center'>
            {title}
          </Typography>
        ))}
      </Box>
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
                    label={room.name?.replace(/^(.*?\d+\/\d+)-/, '$1 ') || room.department?.name || 'ไม่ระบุห้อง'}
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
    </>
  );
};

export default ReportTable;
