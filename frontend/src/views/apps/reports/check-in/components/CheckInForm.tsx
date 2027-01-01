'use client';

import type { useCheckInReport } from '@/hooks/features/check-in/useCheckInReport';

import CheckInControls from './CheckInControls';
import CheckInControlsSkeleton from './CheckInControlsSkeleton';
import CheckInDataGrid from './CheckInDataGrid';

interface CheckInFormProps {
  report: ReturnType<typeof useCheckInReport>;
}

const CheckInForm = ({ report }: CheckInFormProps) => {
  const { currentStudents, hasSavedCheckIn } = report;
  const checkedCount = [
    report.isPresentCheck,
    report.isAbsentCheck,
    report.isLateCheck,
    report.isLeaveCheck,
    report.isInternshipCheck,
  ].reduce((total, studentIds) => total + studentIds.length, 0);

  return (
    <>
      {report.classroomLoading ? (
        <CheckInControlsSkeleton />
      ) : (
        <CheckInControls
          classrooms={report.classrooms}
          defaultClassroom={report.defaultClassroom}
          currentStudentsCount={currentStudents.length}
          checkedCount={checkedCount}
          pendingCount={currentStudents.length - checkedCount}
          loading={report.isSaving}
          hasSavedCheckIn={hasSavedCheckIn}
          developmentReset={
            process.env.NODE_ENV === 'development'
              ? { isResetting: report.isResetting, onReset: report.handleResetCheckIn }
              : undefined
          }
          selectedDate={report.selectedDate}
          onClassroomChange={report.handleSelectChange}
          onDateChange={report.handleDateChange}
          onClear={report.handleClearCheckIn}
          onSaveCheckIn={report.handleSaveCheckIn}
        />
      )}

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
    </>
  );
};

export default CheckInForm;
