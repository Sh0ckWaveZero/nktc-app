'use client';

import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material';

import { ACTIVITY_TYPES } from '../../activity-types';
import CheckInControls from '../../check-in/components/CheckInControls';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';
import { useActivityCheckInEntry } from '../hooks/useActivityCheckInEntry';
import ActivityCheckInDataGrid from './ActivityCheckInDataGrid';

const ActivityCheckInEntry = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const entry = useActivityCheckInEntry();
  const { classrooms, classroom, students, isLoading } = entry;

  return (
    <div id='activity-checkin-page-fragment' style={{ borderRadius: '8px', overflow: 'hidden' }}>
      <Grid id='activity-checkin-main-container' container spacing={isMobile ? 4 : 6}>
        <Grid size={{ xs: 12 }}>
          <Box
            id='activity-checkin-main-container-box'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'background.paper',
            }}
          >
            {/* Header Section */}
            <Box
              id='activity-checkin-header'
              sx={{
                p: 3,
                pb: 2,
                backgroundColor: 'background.paper',
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Typography variant='h6' component='h1' sx={{ fontWeight: 500, mb: 0.5 }}>
                เช็คชื่อกิจกรรม
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 4, color: 'text.secondary' }}>
                <Typography variant='body2' color='inherit'>
                  ชั้น {classroom?.name || 'ไม่ระบุ'}
                </Typography>
                <Typography variant='body2' color='inherit'>
                  {students.length} คน
                </Typography>
                <Typography variant='body2' color='inherit'>
                  {formatThaiFullDate(entry.entryDate)}
                </Typography>
              </Box>
            </Box>

            {/* Content Section */}
            <Box
              id='activity-checkin-content'
              sx={{
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: 'background.paper',
              }}
            >
              {isLoading && students.length === 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
                  <Typography>กำลังโหลดข้อมูล...</Typography>
                </Box>
              )}

              {!isLoading && classrooms.length === 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
                  <Typography sx={{ color: 'text.secondary' }}>ไม่พบข้อมูลห้องเรียน</Typography>
                </Box>
              )}

              {/* Stays visible while loading to prevent layout shift */}
              {classrooms.length > 0 && (
                <Box sx={{ flexShrink: 0, p: isMobile ? 2 : 3, pb: 2 }}>
                  <CheckInControls
                    isMobile={isMobile}
                    classrooms={classrooms}
                    defaultClassroom={classroom}
                    currentStudentsCount={students.length}
                    isComplete={entry.isComplete}
                    loading={isLoading || entry.isSaving}
                    hasSavedCheckIn={entry.hasSavedCheckIn}
                    selectedDate={entry.selectedDate}
                    onDateChange={entry.changeDate}
                    formSize={isMobile ? 'small' : 'medium'}
                    inputFontSize={isMobile ? '0.9rem' : '1rem'}
                    buttonSize='small'
                    onClassroomChange={entry.changeClassroom}
                    onSaveCheckIn={entry.save}
                    activityType={entry.activityType}
                    onActivityTypeChange={entry.changeActivityType}
                    activityTypes={ACTIVITY_TYPES}
                    noteValue={entry.note}
                    onNoteChange={entry.changeNote}
                  />
                </Box>
              )}

              <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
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
              </Box>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </div>
  );
};

export default ActivityCheckInEntry;
