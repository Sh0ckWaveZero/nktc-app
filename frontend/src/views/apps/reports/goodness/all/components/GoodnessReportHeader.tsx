import { Box, Typography } from '@mui/material';

interface GoodnessReportHeaderProps {
  selectedClassroomName: string | null;
  selectedDate: Date | null;
  totalItems: number;
}

export const GoodnessReportHeader = ({
  selectedClassroomName,
  selectedDate,
  totalItems,
}: GoodnessReportHeaderProps) => {
  return (
    <Box id='goodness-report-header' sx={{ px: { xs: 5, lg: 6 }, pt: { xs: 5, lg: 6 }, pb: 2 }}>
      <Typography id='goodness-report-title' variant='h5' component='h1' sx={{ mb: 1 }}>
        รายงานสรุปผลการบันทึกความดี
      </Typography>
      <Box
        id='goodness-report-subtitle'
        sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 4, color: 'text.secondary' }}
      >
        {selectedClassroomName && (
          <Typography variant='body2' color='inherit'>
            ชั้น {selectedClassroomName}
          </Typography>
        )}
        <Typography variant='body2' color='inherit'>
          {totalItems} รายการ
        </Typography>
        {selectedDate instanceof Date && (
          <Typography variant='body2' color='inherit'>
            {selectedDate.toLocaleDateString('th-TH', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Typography>
        )}
      </Box>
    </Box>
  );
};
