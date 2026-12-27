'use client';

import { Box, Card, Grid } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { useCheckInReport } from '@/hooks/features/check-in/useCheckInReport';

import CheckInForm from './components/CheckInForm';
import CheckInPageHeader from './components/CheckInPageHeader';
import ClassroomNotice from './components/ClassroomNotice';

const CheckInReportPage = () => {
  const report = useCheckInReport();
  const { responsiveConfig, classrooms, classroomLoading, classroomError } = report;
  const canCheckIn = !classroomLoading && !classroomError && classrooms.length > 0;

  return (
    <Box id='checkin-page-fragment'>
      <Grid id='checkin-main-container' container spacing={responsiveConfig.containerSpacing}>
        <Grid size={12}>
          <CheckInPageHeader studentCount={report.currentStudents.length} date={report.selectedDate} />
        </Grid>
        <Grid size={12}>
          <Card
            id='checkin-main-container-box'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRadius: SHAPE_TOKENS.surface,
              backgroundColor: 'background.paper',
            }}
          >
            <Box
              id='checkin-content'
              sx={{
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: 'background.paper',
              }}
            >
              {canCheckIn ? (
                <CheckInForm report={report} />
              ) : (
                <ClassroomNotice isLoading={classroomLoading} hasError={Boolean(classroomError)} />
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CheckInReportPage;
