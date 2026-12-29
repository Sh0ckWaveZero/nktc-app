'use client';

import { Box, Dialog, Grid } from '@mui/material';
import React, { useContext } from 'react';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import TableHeader from '@/views/apps/reports/goodness/TableHeader';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import TimelineGoodness from '@/views/apps/student/view/TimelineGoodness';
import { useGoodnessReport } from './hooks/useGoodnessReport';
import { useGoodnessReportColumns } from './components/GoodnessReportColumns';
import { GoodnessReportHeader } from './components/GoodnessReportHeader';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';

const GoodnessAllReportPage = () => {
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
    loadingGoodnessSearch,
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
  } = useGoodnessReport();

  // Columns configuration
  const columns = useGoodnessReportColumns({
    onDetailClick: handleClickOpen,
  });

  // Get selected values for display
  const selectedClassroomName = watch('classroom')?.name || null;
  const selectedDate = watch('goodDate') || null;

  const hasSearch = Boolean(inputValue || selectedClassroomName || currentStudents.length > 0);

  // Get row ID helper
  const getRowId = (row: any) => row.id || row.studentId || `${row.studentId}-${Math.random()}`;

  return (
    ability?.can('read', 'report-goodness-page') &&
    !isAdmin && (
      <React.Fragment>
        <Box id='goodness-report-page'>
          <Grid id='goodness-report-grid-container' container spacing={{ xs: 4, md: 6 }}>
            <Grid size={12}>
              <GoodnessReportHeader
                selectedClassroomName={selectedClassroomName}
                selectedDate={selectedDate}
                totalItems={currentStudents?.length ?? 0}
              />
            </Grid>
            <Grid id='goodness-report-grid-item' size={12}>
              <TableHeader
                control={control}
                classrooms={classrooms}
                classroomLoading={classroomLoading}
                searchText={inputValue}
                onSearchTextChange={setInputValue}
                isPending={isPending}
                onSubmit={handleSearchClick}
                onClear={hasSearch ? handleClearClick : undefined}
              />
              <AppDataGrid
                fillHeight
                columns={columns}
                rows={currentStudents}
                loading={loadingGoodnessSearch || isPending}
                getRowId={getRowId}
                initialState={{ pagination: { paginationModel: { page: 0, pageSize } } }}
                card={{ subtitle: ['classroomName'] }}
              />
            </Grid>
          </Grid>
        </Box>
        <Dialog
          id='goodness-report-detail-dialog'
          fullWidth
          maxWidth='md'
          onClose={handleClose}
          open={open}
          disableAutoFocus={false}
          disableEnforceFocus={true}
          disableRestoreFocus={false}
          keepMounted={false}
        >
          <TimelineGoodness info={info} user={auth.user} onClose={handleClose} />
        </Dialog>
      </React.Fragment>
    )
  );
};

export default GoodnessAllReportPage;
