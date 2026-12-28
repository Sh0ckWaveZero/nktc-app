import { Box, Card, Skeleton } from '@mui/material';

import { getStatuses, rowStyle } from './report-config';

const SKELETON_YEARS = ['voc1', 'voc2', 'voc3', 'high1', 'high2'];

const ReportSkeleton = ({ isActivity }: { isActivity: boolean }) => (
  <Card role='status' aria-label='กำลังโหลดรายงาน'>
    <Box aria-hidden='true'>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, p: 4, alignItems: 'center' }}>
        <Skeleton variant='rounded' height={40} sx={{ flex: { xs: '1 1 100%', sm: '0 1 280px' } }} />
        <Skeleton variant='rounded' height={40} width={130} />
        <Skeleton variant='rounded' height={40} sx={{ flex: { xs: '1 1 150px', sm: '0 1 240px' } }} />
        <Skeleton variant='rounded' height={44} width={190} sx={{ ml: 'auto' }} />
      </Box>
      <Box sx={{ display: { xs: 'none', md: 'block' }, height: 44, bgcolor: 'action.hover' }} />
      {SKELETON_YEARS.map((yearKey) => (
        <Box key={yearKey} sx={{ ...rowStyle(isActivity), borderTop: 1, borderColor: 'divider' }}>
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, pl: 6 }}>
            <Skeleton width={70} height={24} />
            <Skeleton width={150} height={20} />
          </Box>
          <Skeleton width='45%' height={24} sx={{ mx: 'auto', display: { xs: 'none', md: 'block' } }} />
          {getStatuses(isActivity).map(([key]) => (
            <Skeleton key={key} width='45%' height={24} sx={{ mx: 'auto' }} />
          ))}
        </Box>
      ))}
    </Box>
  </Card>
);

export default ReportSkeleton;
