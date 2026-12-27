import { Box, Typography } from '@mui/material';

interface BadnessReportHeaderProps {
  selectedClassroomName: string | null;
  selectedDate: Date | null;
  totalItems: number;
}

export const BadnessReportHeader = ({ selectedClassroomName, selectedDate, totalItems }: BadnessReportHeaderProps) => {
  return (
    <Box id='badness-report-header' sx={{ px: { xs: 5, lg: 6 }, pt: { xs: 5, lg: 6 }, pb: 2 }}>
      <Typography id='badness-report-title' variant='h5' component='h1' sx={{ mb: 1 }}>
        รายงานการบันทึกพฤติกรรมที่ไม่เหมาะสม
      </Typography>
      <Box
        id='badness-report-subtitle'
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
