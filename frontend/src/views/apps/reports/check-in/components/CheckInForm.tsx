'use client';

import { useState } from 'react';
import { Box } from '@mui/material';

import type { useCheckInReport } from '@/hooks/features/check-in/useCheckInReport';

import CheckInControls from './CheckInControls';
import CheckInDataGrid from './CheckInDataGrid';
import CheckInViewToggle, { type CheckInViewMode } from './CheckInViewToggle';
import MobileStudentList from './MobileStudentList';

interface CheckInFormProps {
  report: ReturnType<typeof useCheckInReport>;
}

const CheckInForm = ({ report }: CheckInFormProps) => {
  // บนมือถือ: ค่าเริ่มต้นแสดงตารางแบบ desktop ('table') ผู้ใช้สามารถสลับไปมุมมองการ์ด ('cards') ได้
  const [mobileViewMode, setMobileViewMode] = useState<CheckInViewMode>('table');
  const { responsiveConfig, currentStudents, hasSavedCheckIn } = report;
  const statusSelections = {
    present: report.isPresentCheck,
    absent: report.isAbsentCheck,
    late: report.isLateCheck,
    leave: report.isLeaveCheck,
    internship: report.isInternshipCheck,
  };
  const checkedCount = Object.values(statusSelections).reduce((total, studentIds) => total + studentIds.length, 0);

  return (
    <>
      <Box
        sx={{
          flexShrink: 0,
          px: responsiveConfig.cardPadding,
          pt: 4,
          pb: 3,
          backgroundColor: 'action.hover',
        }}
      >
        <CheckInControls
          isMobile={responsiveConfig.isMobile}
          classrooms={report.classrooms}
          defaultClassroom={report.defaultClassroom}
          currentStudentsCount={currentStudents.length}
          isComplete={checkedCount === currentStudents.length && currentStudents.length > 0}
          loading={report.isSaving}
          hasSavedCheckIn={hasSavedCheckIn}
          developmentReset={
            process.env.NODE_ENV === 'development'
              ? { isResetting: report.isResetting, onReset: report.handleResetCheckIn }
              : undefined
          }
          selectedDate={report.selectedDate}
          formSize={responsiveConfig.formSize}
          inputFontSize={responsiveConfig.inputFontSize}
          buttonSize={responsiveConfig.buttonSize}
          onClassroomChange={report.handleSelectChange}
          onDateChange={report.handleDateChange}
          onSaveCheckIn={report.handleSaveCheckIn}
        />
      </Box>

      <Box
        sx={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 2, md: 3 },
        }}
      >
        {responsiveConfig.isMobile && <CheckInViewToggle value={mobileViewMode} onChange={setMobileViewMode} />}

        {responsiveConfig.isMobile && mobileViewMode === 'cards' ? (
          <Box id='checkin-mobile-scroll-container'>
            <MobileStudentList
              students={currentStudents}
              pendingStudents={report.mobilePendingStudents}
              paginatedStudents={report.getPaginatedStudents()}
              pendingStudentsCount={report.mobilePendingStudentsCount}
              filteredStudentsCount={report.mobileFilteredStudentsCount}
              studentFilter={report.mobileStudentFilter}
              statusSelections={statusSelections}
              hasSavedCheckIn={hasSavedCheckIn}
              currentPage={report.mobilePage}
              totalPages={report.getTotalMobilePages()}
              pageSize={report.mobilePageSize}
              onFilterChange={report.handleMobileStudentFilterChange}
              onStatusChange={(studentId, checkInStatus) => report.onHandleToggle(checkInStatus, studentId)}
              onPageChange={report.handleMobilePageChange}
            />
          </Box>
        ) : (
          <CheckInDataGrid
            students={currentStudents}
            loading={report.classroomLoading}
            pageSize={report.pageSize}
            currentPage={report.currentPage}
            isPresentCheckAll={report.isPresentCheckAll}
            isAbsentCheckAll={report.isAbsentCheckAll}
            isLateCheckAll={report.isLateCheckAll}
            isLeaveCheckAll={report.isLeaveCheckAll}
            isInternshipCheckAll={report.isInternshipCheckAll}
            isPresentCheck={report.isPresentCheck}
            isAbsentCheck={report.isAbsentCheck}
            isLateCheck={report.isLateCheck}
            isLeaveCheck={report.isLeaveCheck}
            isInternshipCheck={report.isInternshipCheck}
            hasSavedCheckIn={hasSavedCheckIn}
            onPaginationModelChange={report.handlePaginationModelChange}
            onCellClick={report.handleCellClick}
            onColumnHeaderClick={report.handleColumnHeaderClick}
          />
        )}
      </Box>
    </>
  );
};

export default CheckInForm;
