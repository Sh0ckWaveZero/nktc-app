import { Box, Skeleton, Stack, Typography } from '@mui/material';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import { Trophy } from '@/@core/components/icon/lucide';
import CustomAvatar from '@/@core/components/mui/avatar';
import type { GoodnessSummaryRow } from '@/hooks/queries/useGoodness';
import { getGoodnessFullName } from '../goodness-summary.utils';

interface GoodnessLeadersProps {
  leaders: GoodnessSummaryRow[];
  isLoading?: boolean;
}

const LEADER_PLACEHOLDERS = [1, 2, 3];

const GoodnessLeaders = ({ leaders, isLoading = false }: GoodnessLeadersProps) => (
  <DashboardWidget id='goodness-summary-leaders'>
    <WidgetHeader id='goodness-summary-leaders-title' icon={<Trophy />} title='คะแนนสูงสุด 3 อันดับแรก' />
    <Box
      component='ol'
      aria-labelledby='goodness-summary-leaders-title'
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gap: { xs: 4, md: 5 },
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
      }}
    >
      {isLoading &&
        LEADER_PLACEHOLDERS.map((rank) => (
          <Stack key={rank} component='li' aria-hidden direction='row' sx={{ gap: 3, alignItems: 'center' }}>
            <Skeleton variant='circular' width={44} height={44} sx={{ flexShrink: 0 }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant='text' width='70%' />
              <Skeleton variant='text' width='40%' />
            </Box>
            <Skeleton variant='text' width={64} height={32} />
          </Stack>
        ))}
      {leaders.map((row) => (
        <Stack key={row.studentKey} component='li' direction='row' sx={{ gap: 3, alignItems: 'center', minWidth: 0 }}>
          <CustomAvatar
            skin={row.runningNumber === 1 ? 'filled' : 'light'}
            color='success'
            sx={{ width: 44, height: 44, fontWeight: 600 }}
          >
            {row.runningNumber}
          </CustomAvatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{getGoodnessFullName(row)}</Typography>
            <Typography variant='caption' component='p'>
              {row.classroomName || '-'}
            </Typography>
          </Box>
          <Typography component='p' variant='h5' sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
            {row.goodnessScore.toLocaleString('th-TH')}{' '}
            <Typography component='span' variant='caption'>
              คะแนน
            </Typography>
          </Typography>
        </Stack>
      ))}
    </Box>
  </DashboardWidget>
);

export default GoodnessLeaders;
