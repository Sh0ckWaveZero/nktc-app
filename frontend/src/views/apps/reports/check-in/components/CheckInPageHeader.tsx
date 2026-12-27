import { Box, Stack, Typography } from '@mui/material';

import { formatThaiFullDate } from '../../utils/format-thai-full-date';

interface CheckInPageHeaderProps {
  studentCount: number;
  date: Date;
}

const CheckInPageHeader = ({ studentCount, date }: CheckInPageHeaderProps) => (
  <Box
    id='checkin-header'
    sx={{
      p: { xs: 2, sm: 3, md: 4 },
      backgroundColor: 'background.paper',
    }}
  >
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={{ xs: 2, sm: 3 }}
      sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
    >
      <Typography
        variant='h5'
        component='h1'
        sx={{ fontWeight: 500, lineHeight: 1.3, fontSize: { xs: '1.125rem', sm: '1.5rem' } }}
      >
        เช็คชื่อกิจกรรมหน้าเสาธง
      </Typography>

      <Stack
        direction='row'
        spacing={2}
        useFlexGap
        sx={{ alignItems: 'center', flexWrap: 'wrap', color: 'text.secondary' }}
      >
        <Typography variant='body2' sx={{ color: 'inherit', whiteSpace: 'nowrap' }}>
          {studentCount} คน
        </Typography>
        <Typography variant='body2' sx={{ color: 'inherit' }}>
          {formatThaiFullDate(date)}
        </Typography>
      </Stack>
    </Stack>
  </Box>
);

export default CheckInPageHeader;
