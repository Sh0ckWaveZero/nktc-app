'use client';

import Card from '@mui/material/Card';
import PageHeader from '@/@core/components/page-header';
import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ACTIVITY_TYPES } from '../../activity-types';
import CheckInControls from '../../check-in/components/CheckInControls';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';
import { useActivityCheckInEntry } from '../hooks/useActivityCheckInEntry';
import ActivityCheckInDataGrid from './ActivityCheckInDataGrid';
import { ClipboardCheckOutline } from '@/@core/components/icon/lucide';

const ActivityCheckInEntry = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const entry = useActivityCheckInEntry();
  const { classrooms, classroom, students, isLoading } = entry;

  return (
    <div id='activity-checkin-page-fragment'>
      <Grid id='activity-checkin-main-container' container spacing={isMobile ? 4 : 6}>
        <Grid size={12}>
          <PageHeader
            id='activity-checkin-header'
            title='เช็คชื่อกิจกรรม'
            icon={<ClipboardCheckOutline />}
            facts={[`ชั้น ${classroom?.name || 'ไม่ระบุ'}`, `${students.length} คน`, formatThaiFullDate(entry.entryDate)]}
          />
        </Grid>
        <Grid size={12}>
          <Card
            id='activity-checkin-main-container-box'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'background.paper',
            }}
          >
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
                <Box sx={{ flexShrink: 0, p: isMobile ? 3 : 4, pb: 2 }}>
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
          </Card>
        </Grid>
      </Grid>
    </div>
  );
};

export default ActivityCheckInEntry;
