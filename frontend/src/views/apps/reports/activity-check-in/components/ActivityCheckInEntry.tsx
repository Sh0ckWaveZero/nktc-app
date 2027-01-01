'use client';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import { Card, Grid, useMediaQuery, useTheme } from '@mui/material';
import NoAdvisorClassroom from '@/components/no-advisor-classroom';
import ReportLoadError from '../../components/ReportLoadError';
import { ACTIVITY_TYPES } from '../../activity-types';
import CheckInControls from '../../check-in/components/CheckInControls';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';
import { useActivityCheckInEntry } from '../hooks/useActivityCheckInEntry';
import CheckInControlsSkeleton from '../../check-in/components/CheckInControlsSkeleton';
import ActivityCheckInDataGrid from './ActivityCheckInDataGrid';

const ActivityCheckInEntry = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const entry = useActivityCheckInEntry();
  const { classrooms, classroom, students, isLoading } = entry;

  return (
    <div id='activity-checkin-page-fragment'>
      <Grid id='activity-checkin-main-container' container spacing={isMobile ? 4 : 6}>
        <Grid size={12}>
          <PageSummaryBar
            id='activity-checkin-header'
            screenReaderTitle='เช็คชื่อกิจกรรม'
            isLoading={isLoading && classrooms.length === 0}
            facts={[`ชั้น ${classroom?.name || 'ไม่ระบุ'}`, `${students.length} คน`, formatThaiFullDate(entry.entryDate)]}
          />
        </Grid>
        <Grid size={12}>
          {isLoading && classrooms.length === 0 && <CheckInControlsSkeleton />}

          {!isLoading && classrooms.length === 0 && (
            <>
              {entry.hasLoadError ? (
                <Card>
                  <ReportLoadError onRetry={entry.retry} />
                </Card>
              ) : (
                <NoAdvisorClassroom />
              )}
            </>
          )}

          {/* Stays visible while loading to prevent layout shift */}
          {classrooms.length > 0 && (
            <CheckInControls
              classrooms={classrooms}
              defaultClassroom={classroom}
              currentStudentsCount={students.length}
              checkedCount={entry.present.length + entry.absent.length}
              pendingCount={entry.pendingCount}
              loading={isLoading || entry.isSaving}
              hasSavedCheckIn={entry.hasSavedCheckIn}
              selectedDate={entry.selectedDate}
              onDateChange={entry.changeDate}
              onClassroomChange={entry.changeClassroom}
              onClear={entry.clearStatuses}
              onSaveCheckIn={entry.save}
              activityType={entry.activityType}
              onActivityTypeChange={entry.changeActivityType}
              activityTypes={ACTIVITY_TYPES}
              noteValue={entry.note}
              onNoteChange={entry.changeNote}
            />
          )}
          <ActivityCheckInDataGrid
            students={students}
            loading={isLoading}
            pageSize={entry.pageSize}
            currentPage={entry.currentPage}
            presentIds={entry.present}
            absentIds={entry.absent}
            hasSavedCheckIn={entry.hasSavedCheckIn}
            onPaginationModelChange={entry.changePagination}
            onCellClick={entry.toggleStatus}
            onColumnHeaderClick={entry.toggleEveryone}
          />
        </Grid>
      </Grid>
    </div>
  );
};

export default ActivityCheckInEntry;
