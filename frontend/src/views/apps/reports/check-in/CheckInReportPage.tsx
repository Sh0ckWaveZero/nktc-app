'use client';

import { Box, Card, Grid } from '@mui/material';

import { useCheckInReport } from '@/hooks/features/check-in/useCheckInReport';

import CheckInForm from './components/CheckInForm';
import CheckInPageHeader from './components/CheckInPageHeader';
import ClassroomNotice from './components/ClassroomNotice';

const CheckInReportPage = () => {
  const report = useCheckInReport();
  const { classrooms, classroomLoading, classroomError } = report;
  const showForm = classroomLoading || (!classroomError && classrooms.length > 0);

  return (
    <Box id='checkin-page-fragment'>
      <Grid id='checkin-main-container' container spacing={{ xs: 4, lg: 6 }}>
        <Grid size={12}>
          <CheckInPageHeader
            studentCount={report.currentStudents.length}
            date={report.selectedDate}
            isLoading={classroomLoading}
          />
        </Grid>
        <Grid size={12}>
          {showForm ? (
            <CheckInForm report={report} />
          ) : (
            <Card id='checkin-main-container-box'>
              <ClassroomNotice hasError={Boolean(classroomError)} />
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CheckInReportPage;
