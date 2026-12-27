'use client';

import PageHeader from '@/@core/components/page-header';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useCallback, useMemo } from 'react';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import AppListDataGrid from '@/@core/components/data-grid/AppListDataGrid';
import { useStudentList } from '@/hooks/features/student';
import { studentKeys } from '@/libs/react-query/queryKeys';
import TableHeader from '@/views/apps/student/list/TableHeader';
import StudentListDialogs from '@/views/apps/student/list/components/StudentListDialogs';
import type { StudentListRow } from '@/views/apps/student/list/types';
import { getColumns } from '@/views/apps/student/list/utils/getColumns';
import { getStudentSummaryItems } from '@/views/apps/student/list/utils/getStudentSummaryItems';
import SecurityResetDialogs from '@/views/apps/user/view/components/SecurityResetDialogs';
import { useSecurityReset } from '@/views/apps/user/view/hooks/useSecurityReset';
import AppListCard from '@/@core/components/list-page/AppListCard';
import { ListAddButton } from '@/@core/components/toolbar';
import { AccountSchool } from '@/@core/components/icon/lucide';

const getAccountName = (student?: StudentListRow): string => {
  const account = student?.user?.account;

  return `${account?.firstName || ''} ${account?.lastName || ''}`.trim();
};

const StudentListPage = () => {
  const list = useStudentList();
  const {
    students,
    isAdmin,
    currentClassroomId,
    pageSize,
    setPageSize,
    handleDeleteClick,
    handleGraduationClick,
    handleIndividualPromoteClick,
  } = list;

  const queryClient = useQueryClient();
  const { resetTarget, openMfaReset, openPasskeyReset, closeReset, confirmReset, isResettingMfa, isResettingPasskey } =
    useSecurityReset<StudentListRow>({
      onSuccess: () => void queryClient.invalidateQueries({ queryKey: studentKeys.all }),
    });
  const resetStudentName = getAccountName(resetTarget?.account);

  const handlePaginationModelChange = useCallback(
    (model: { pageSize: number; page: number }) => setPageSize(model.pageSize),
    [setPageSize],
  );

  const studentSummaryItems = useMemo(() => getStudentSummaryItems(students), [students]);

  const columns = useMemo(
    () =>
      getColumns({
        isAdmin,
        currentClassroomId,
        onResetMfa: openMfaReset,
        onResetPasskey: openPasskeyReset,
        onPromote: handleIndividualPromoteClick,
        onGraduate: handleGraduationClick,
        onDelete: handleDeleteClick,
      }),
    [
      currentClassroomId,
      handleDeleteClick,
      handleGraduationClick,
      handleIndividualPromoteClick,
      isAdmin,
      openMfaReset,
      openPasskeyReset,
    ],
  );

  return (
    <React.Fragment>
      <Grid id='student-list-container' container spacing={{ xs: 4, md: 6 }}>
        <Grid size={12}>
          <PageHeader
            id='student-list-header'
            title='รายชื่อนักเรียน'
            icon={<AccountSchool />}
            stats={studentSummaryItems}
            actions={
              <ListAddButton id='add-student-button' component={Link} href='/apps/student/add'>
                เพิ่มนักเรียน
              </ListAddButton>
            }
          />
        </Grid>
        <Grid size={12}>
          <AppListCard id='student-list-card'>
            <TableHeader
              classrooms={list.classrooms}
              defaultClassroom={list.initClassroom}
              fullName={list.currentStudent}
              loading={list.loadingClassroom}
              loadingStudents={list.loadingStudent}
              onHandleChange={list.handleChangeClassroom}
              onHandleChangeStudent={list.handleChangeFullName}
              onHandleStudentId={list.handleStudentId}
              onSearchChange={list.handleSearchChange}
              onImportStudents={list.handleImportStudents}
              onDownloadTemplate={list.handleDownloadTemplate}
              onExportStudents={list.handleExportStudents}
              onBulkGraduate={isAdmin ? list.handleBulkGraduationClick : undefined}
              onBulkPromote={isAdmin ? list.handlePromoteClick : undefined}
              onDeleteAll={isAdmin ? list.handleBulkDeleteClick : undefined}
              onStatusChange={list.handleStatusChange}
              studentStatus={list.searchValue.studentStatus}
              studentId={list.searchValue.studentId}
              students={students}
              canImportStudents={isAdmin}
              isImportingStudents={list.isImportingStudents}
              isDownloadingTemplate={list.isDownloadingTemplate}
              isExportingStudents={list.isExportingStudents}
              isPromoting={list.isPromoting}
              isDeleting={list.isDeletingAll}
            />
            <Box id='student-list-data-grid'>
              <AppListDataGrid
                rows={students}
                columns={columns}
                loading={list.loadingStudent}
                disableRowSelectionOnClick
                disableColumnMenu
                getRowHeight={() => 'auto'}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize, page: 0 },
                  },
                }}
                pageSizeOptions={[10, 25, 50]}
                onPaginationModelChange={handlePaginationModelChange}
                slots={{ noRowsOverlay: CustomNoRowsOverlay }}
              />
            </Box>
          </AppListCard>
        </Grid>
      </Grid>
      <StudentListDialogs list={list} />
      <SecurityResetDialogs
        idPrefix='student'
        subject='นักเรียน'
        openType={resetTarget?.type}
        mfaTitle={`รีเซ็ต MFA ของ ${resetStudentName}`}
        passkeyTitle={`รีเซ็ต Passkey ของ ${resetStudentName}`}
        isResettingMfa={isResettingMfa}
        isResettingPasskey={isResettingPasskey}
        onConfirm={confirmReset}
        onClose={closeReset}
      />
    </React.Fragment>
  );
};

StudentListPage.acl = {
  action: 'read',
  subject: 'student-list-pages',
};

export default StudentListPage;
