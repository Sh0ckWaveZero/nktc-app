'use client';

import { Box, Card, Grid } from '@mui/material';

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
          {canCheckIn ? (
            <CheckInForm report={report} />
          ) : (
            <Card id='checkin-main-container-box'>
              <ClassroomNotice isLoading={classroomLoading} hasError={Boolean(classroomError)} />
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CheckInReportPage;
