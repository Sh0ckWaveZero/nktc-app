import { alpha } from '@mui/material/styles';
import { Box, Card, Skeleton, Typography } from '@mui/material';

import { getActivityTypeLabel } from '../activity-check-in/report-utils';
import { numberFormat, percentFormat, STATUS_STYLE, type StatusKey } from './report-config';
import { getShortDateLabel } from './report-period';
import type { AttendanceReportState } from './use-attendance-report';

interface SummaryValueProps {
  report: AttendanceReportState;
  count: number;
}

const SummaryValue = ({ report, count }: SummaryValueProps) => {
  const { loading, view } = report;
  if (loading) return <Skeleton width='3em' sx={{ fontSize: { xs: 22, sm: 25, md: 31 }, lineHeight: 1.35 }} />;
  if (!view.checkedCount) return <Typography variant='body2'>ไม่มีข้อมูล</Typography>;
  return (
    <>
      <Typography sx={{ fontSize: { xs: 22, sm: 25, md: 31 }, lineHeight: 1.35, fontWeight: 600 }}>
        {numberFormat.format(count)}
      </Typography>
      {view.total > 0 && (
        <Typography variant='body2' color='text.secondary'>
          {percentFormat.format(count / view.total)}
        </Typography>
      )}
    </>
  );
};

const getCardColumn = (isActivity: boolean, index: number) =>
  isActivity ? 'auto' : { xs: index === 0 ? 'span 2' : 'span 1', sm: index < 2 ? 'span 3' : 'span 2', lg: 'span 1' };

interface SummaryCardProps {
  report: AttendanceReportState;
  status: StatusKey;
  title: string;
  index: number;
}

const SummaryCard = ({ report, status, title, index }: SummaryCardProps) => {
  const { loading, isActivity, view } = report;
  const [Icon, tone] = STATUS_STYLE[status];
  const isSelected = report.filters.status === status;
  const count = view.summaryRooms.reduce((sum, room) => sum + room[status], 0);
  // ยอดวันก่อนเป็นของทั้งวิทยาลัย จึงเทียบได้เฉพาะตอนไม่ได้กรองห้อง
  const canCompare = report.period === 'daily' && !view.hasFilters && !loading;
  const previous = canCompare ? report.value.previous : undefined;
  return (
    <Card
      variant='outlined'
      sx={{
        position: 'relative',
        borderColor: isSelected ? 'primary.main' : 'divider',
        bgcolor: (theme) => (isSelected ? alpha(theme.palette.primary.main, 0.06) : theme.palette.background.paper),
        gridColumn: getCardColumn(isActivity, index),
        p: { xs: 2, sm: 3 },
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ display: 'flex', color: tone + '.main' }}>
          <Icon fontSize='small' />
        </Box>
        <Typography component='h2' color='text.secondary' sx={{ fontWeight: 500 }}>
          {title}
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: { xs: 0.75, sm: 1.5 },
          mt: 1,
          mb: previous ? 2 : 0,
        }}
      >
        <SummaryValue count={count} report={report} />
      </Box>

      {previous && (
        <Typography variant='body2' color='text.secondary'>
          {getShortDateLabel(previous.date)}
          {' จำนวน '}
          {numberFormat.format(previous[status])} คน
        </Typography>
      )}
      <Box
        component='button'
        type='button'
        aria-label={'กรองห้องที่มีนักเรียน' + title}
        aria-pressed={isSelected}
        disabled={loading}
        onClick={() => report.toggleStatus(status)}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          border: 0,
          borderRadius: 'inherit',
          bgcolor: 'transparent',
          cursor: 'pointer',
          '&:hover': { bgcolor: 'action.hover' },
          '&:focus-visible': { outlineOffset: '-2px !important', outlineColor: 'primary.main' },
        }}
      />
    </Card>
  );
};

/** การ์ดยอดรวมแต่ละสถานะ กดเพื่อกรองห้อง */
const ReportSummary = ({ report }: { report: AttendanceReportState }) => {
  const { isActivity, activityType, loading, statuses } = report;
  return (
    <Box
      component='section'
      aria-label={isActivity ? 'สรุปการเข้าร่วม' + getActivityTypeLabel(activityType ?? '') : 'สรุปการมาเรียนในช่วงที่เลือก'}
      aria-busy={loading}
      sx={{
        display: 'grid',
        gridTemplateColumns: isActivity
          ? 'repeat(2,minmax(0,1fr))'
          : {
              xs: 'repeat(2,minmax(0,1fr))',
              sm: 'repeat(6,minmax(0,1fr))',
              lg: 'repeat(5,minmax(0,1fr))',
            },
        gap: { xs: 2, md: 4 },
        mb: 5,
      }}
    >
      {statuses.map(([key, title], index) => (
        <SummaryCard key={key} report={report} status={key} title={title} index={index} />
      ))}
    </Box>
  );
};

export default ReportSummary;
