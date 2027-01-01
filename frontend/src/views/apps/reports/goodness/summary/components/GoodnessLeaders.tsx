import { Box, Skeleton, Stack, Typography } from '@mui/material';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import { Trophy } from '@/@core/components/icon/lucide';
import CustomAvatar from '@/@core/components/mui/avatar';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import type { GoodnessSummaryRow } from '@/hooks/queries/useGoodness';
import { getGoodnessFullName } from '../goodness-summary.utils';

interface GoodnessLeadersProps {
  leaders: GoodnessSummaryRow[];
  isLoading?: boolean;
}

const LEADER_PLACEHOLDERS = [1, 2, 3] as const;

const GRID_SX = {
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
} as const;

const getCellSx = (index: number, total: number) => ({
  px: { xs: 4, sm: 5 },
  py: { xs: 4, md: 4.5 },
  minWidth: 0,
  borderBottom: { xs: index < total - 1 ? '1px solid' : 'none', md: 'none' },
  borderRight: { xs: 'none', md: index < total - 1 ? '1px solid' : 'none' },
  borderColor: 'divider',
});

const GoodnessLeaders = ({ leaders, isLoading = false }: GoodnessLeadersProps) => (
  <DashboardWidget id='goodness-summary-leaders' disablePadding>
    <Box sx={{ px: { xs: 4, sm: 5 }, py: 3.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <WidgetHeader id='goodness-summary-leaders-title' icon={<Trophy />} title='คะแนนสูงสุด 3 อันดับแรก' />
    </Box>
    {isLoading ? (
      <Box role='status' aria-label='กำลังโหลดข้อมูลคะแนนสูงสุด 3 อันดับแรก' sx={GRID_SX}>
        {LEADER_PLACEHOLDERS.map((rank, index) => (
          <Stack
            key={rank}
            aria-hidden='true'
            direction='row'
            sx={{ ...getCellSx(index, LEADER_PLACEHOLDERS.length), gap: 3, alignItems: 'center' }}
          >
            <Skeleton variant='circular' width={36} height={36} sx={{ flexShrink: 0 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Skeleton variant='text' width='68%' />
              <Skeleton variant='text' width='42%' />
            </Box>
            <Skeleton variant='text' width={52} height={32} />
          </Stack>
        ))}
      </Box>
    ) : (
      <Box
        component='ol'
        aria-labelledby='goodness-summary-leaders-title'
        sx={{ ...GRID_SX, listStyle: 'none', m: 0, p: 0 }}
      >
        {leaders.map((row, index) => {
          const isFirst = row.runningNumber === 1;
          const recordCount = row.records?.length ?? 0;

          return (
            <Stack
              key={row.studentKey}
              component='li'
              direction='row'
              sx={{ ...getCellSx(index, leaders.length), gap: 3, alignItems: 'center' }}
            >
              <CustomAvatar
                skin={isFirst ? 'filled' : 'light'}
                color='success'
                sx={{
                  width: 36,
                  height: 36,
                  flexShrink: 0,
                  fontSize: TYPE_SCALE.body.size,
                  fontWeight: FONT_WEIGHTS.semibold,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {row.runningNumber}
              </CustomAvatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontWeight: isFirst ? FONT_WEIGHTS.semibold : FONT_WEIGHTS.medium,
                    lineHeight: 1.4,
                    color: 'text.primary',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {getGoodnessFullName(row)}
                </Typography>
                <Stack direction='row' sx={{ gap: 1.5, flexWrap: 'wrap', alignItems: 'baseline' }}>
                  <Typography variant='caption' component='span' sx={{ color: 'text.secondary' }}>
                    {row.classroomName || '-'}
                  </Typography>
                  {recordCount > 0 && (
                    <Typography variant='caption' component='span' sx={{ color: 'text.secondary' }}>
                      บันทึก {recordCount.toLocaleString('th-TH')} ครั้ง
                    </Typography>
                  )}
                </Stack>
              </Box>
              <Stack sx={{ flexShrink: 0, alignItems: 'flex-end', lineHeight: 1 }}>
                <Typography
                  component='p'
                  variant='h3'
                  sx={{
                    lineHeight: 1.1,
                    fontWeight: FONT_WEIGHTS.semibold,
                    fontVariantNumeric: 'tabular-nums',
                    color: isFirst ? 'success.text' : 'text.primary',
                  }}
                >
                  {row.goodnessScore.toLocaleString('th-TH')}
                </Typography>
                <Typography component='span' variant='caption' sx={{ color: 'text.secondary' }}>
                  คะแนน
                </Typography>
              </Stack>
            </Stack>
          );
        })}
      </Box>
    )}
  </DashboardWidget>
);

export default GoodnessLeaders;
