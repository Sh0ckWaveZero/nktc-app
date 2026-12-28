'use client';

import { Box, Dialog, Grid, IconButton, styled } from '@mui/material';
import React, { useContext } from 'react';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import TableHeader from '@/views/apps/reports/goodness/TableHeader';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import TimelineBadness from '@/views/apps/student/view/TimelineBadness';
import { useBadnessReport } from './hooks/useBadnessReport';
import { useBadnessReportColumns } from './components/BadnessReportColumns';
import { BadnessReportHeader } from './components/BadnessReportHeader';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { Close as CloseIcon } from '@/@core/components/icon/lucide';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

const DialogCloseButton = React.memo(({ onClose }: { onClose: () => void }) => (
  <IconButton
    id='badness-report-detail-dialog-close-button'
    aria-label='close'
    onClick={onClose}
    sx={(theme) => ({
      position: 'absolute',
      right: 8,
      top: 8,
      color: theme.palette.grey[500],
      zIndex: 1,
    })}
  >
    <CloseIcon />
  </IconButton>
));

DialogCloseButton.displayName = 'DialogCloseButton';

const BadnessAllReportPage = () => {
  // ** Hooks
  const auth = useAuth();
  const { isAdmin } = useRole();
  const ability = useContext(AbilityContext);

  // Business logic hook
  const {
    control,
    watch,
    classrooms,
    classroomLoading,
    currentStudents,
    isPending,
    pageSize,
    inputValue,
    open,
    info,
    handleClickOpen,
    handleClose,
    setInputValue,
    handleSearchClick,
    handleClearClick,
  } = useBadnessReport();

  // Columns configuration
  const columns = useBadnessReportColumns({
    onDetailClick: handleClickOpen,
  });

  // Get selected values for display
  const selectedClassroomName = watch('classroom')?.name || null;
  const selectedDate = watch('badDate') || null;

  const hasSearch = Boolean(inputValue || selectedClassroomName || currentStudents.length > 0);

  // Get row ID helper
  const getRowId = (row: any) => row.id || row.studentId || `${row.studentId}-${Math.random()}`;

  return (
    ability?.can('read', 'report-badness-page') &&
    !isAdmin && (
      <React.Fragment>
        <Box id='badness-report-page'>
          <Grid id='badness-report-grid-container' container spacing={{ xs: 4, md: 6 }}>
            <Grid size={12}>
              <BadnessReportHeader
                selectedClassroomName={selectedClassroomName}
                selectedDate={selectedDate}
                totalItems={currentStudents?.length ?? 0}
              />
            </Grid>
            <Grid id='badness-report-grid-item' size={12}>
              <TableHeader
                control={control}
                classrooms={classrooms}
                classroomLoading={classroomLoading}
                searchText={inputValue}
                onSearchTextChange={setInputValue}
                dateField={{ name: 'badDate', label: 'วันที่บันทึก' }}
                isPending={isPending}
                onSubmit={handleSearchClick}
                onClear={hasSearch ? handleClearClick : undefined}
              />
              <AppDataGrid
                columns={columns}
                rows={currentStudents}
                loading={isPending}
                getRowId={getRowId}
                initialState={{ pagination: { paginationModel: { page: 0, pageSize } } }}
                card={{ subtitle: ['studentId', 'name'] }}
              />
            </Grid>
          </Grid>
        </Box>
        <BootstrapDialog
          id='badness-report-detail-dialog'
          fullWidth
          maxWidth='md'
          onClose={handleClose}
          aria-labelledby='badness-detail-dialog-title'
          open={open}
          disableAutoFocus={false}
          disableEnforceFocus={true}
          disableRestoreFocus={false}
          keepMounted={false}
          sx={{
            '& .MuiDialog-container': {
              '& .MuiPaper-root': {
                maxHeight: '90vh',
              },
            },
            '& .MuiDialogContent-root': {
              maxHeight: 'calc(90vh - 64px)',
              overflowY: 'auto',
            },
          }}
        >
          <Box
            id='badness-report-detail-dialog-content'
            sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}
          >
            {handleClose && <DialogCloseButton onClose={handleClose} />}
            <TimelineBadness info={info} user={auth.user} />
          </Box>
        </BootstrapDialog>
      </React.Fragment>
    )
  );
};

export default BadnessAllReportPage;
