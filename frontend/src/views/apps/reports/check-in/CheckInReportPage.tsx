'use client';

import { Alert, Box, Grid } from '@mui/material';

import NoAdvisorClassroom, { NoAttendanceTask } from '@/components/no-advisor-classroom';
import { useCheckInReport } from '@/hooks/features/check-in/useCheckInReport';
import { useAuth } from '@/hooks/useAuth';

import AttendanceTasks from './components/attendance-tasks';
import CheckInForm from './components/CheckInForm';
import CheckInPageHeader from './components/CheckInPageHeader';

const CheckInReportPage = () => {
  const { user } = useAuth();
  const report = useCheckInReport();
  const { classrooms, classroomLoading, classroomError } = report;
  const hasNoClassroom = !classroomLoading && !classroomError && classrooms.length === 0;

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
          {hasNoClassroom && !user?.teacher?.id ? (
            <NoAdvisorClassroom />
          ) : (
            <AttendanceTasks
              empty={hasNoClassroom ? <NoAttendanceTask title='ไม่มีงานเช็กชื่อแทนในวันที่เลือก' /> : undefined}
            />
          )}
        </Grid>
        {!hasNoClassroom && (
          <Grid size={12}>
            {classroomError && !classroomLoading ? (
              <Alert severity='error'>ไม่สามารถโหลดข้อมูลห้องเรียนได้ กรุณาลองใหม่อีกครั้ง</Alert>
            ) : (
              <CheckInForm report={report} />
            )}
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default CheckInReportPage;
