'use client';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useCallback, useMemo } from 'react';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import { useStudentList } from '@/hooks/features/student';
import { studentKeys } from '@/libs/react-query/queryKeys';
import TableHeader from '@/views/apps/student/list/TableHeader';
import StudentListDialogs from '@/views/apps/student/list/components/StudentListDialogs';
import StudentListToolsMenu from '@/views/apps/student/list/components/StudentListToolsMenu';
import type { StudentListRow } from '@/views/apps/student/list/types';
import { getColumns } from '@/views/apps/student/list/utils/getColumns';
import { getStudentSummaryItems } from '@/views/apps/student/list/utils/getStudentSummaryItems';
import SecurityResetDialogs from '@/views/apps/user/view/components/SecurityResetDialogs';
import { useSecurityReset } from '@/views/apps/user/view/hooks/useSecurityReset';
import { useMay } from '@/hooks/useMay';
import { ListAddButton } from '@/@core/components/toolbar';

const getAccountName = (student?: StudentListRow): string => {
  const account = student?.user?.account;

  return `${account?.firstName || ''} ${account?.lastName || ''}`.trim();
};

const StudentListPage = () => {
  const list = useStudentList();
  const {
    students,
    currentClassroomId,
    pageSize,
    setPageSize,
    handleDeleteClick,
    handleGraduationClick,
    handleIndividualPromoteClick,
  } = list;

  const mayPromote = useMay('classrooms.update');
  const mayDeleteClassroom = useMay('classrooms.delete');
  const mayImport = useMay('studentImport.create');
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
      openMfaReset,
      openPasskeyReset,
    ],
  );

  const hasTools = Boolean(mayPromote || mayImport || mayDeleteClassroom);
  const hasFilter = Boolean(
    list.searchValue.fullName || list.searchValue.studentId || list.searchValue.studentStatus,
  );
  const hasLoadError = list.isClassroomError || list.isStudentError;
  const hasNoClassrooms = !list.loadingClassroom && !list.isClassroomError && list.classrooms.length === 0;

  return (
    <React.Fragment>
      <Grid id='student-list-container' container spacing={{ xs: 4, md: 6 }}>
        <Grid size={12}>
          <PageSummaryBar
            id='student-list-header'
            screenReaderTitle='รายชื่อนักเรียน'
            isLoading={list.loadingStudent}
            stats={studentSummaryItems}
            actions={
              <>
                {hasTools && (
                  <StudentListToolsMenu
                    onImportStudents={list.handleImportStudents}
                    onDownloadTemplate={list.handleDownloadTemplate}
                    onExportStudents={list.handleExportStudents}
                    onBulkGraduate={mayPromote ? list.handleBulkGraduationClick : undefined}
                    onBulkPromote={mayPromote ? list.handlePromoteClick : undefined}
                    onDeleteAll={mayDeleteClassroom ? list.handleBulkDeleteClick : undefined}
                    hasStudents={students.length > 0}
                    canImportStudents={mayImport}
                    isImportingStudents={list.isImportingStudents}
                    isDownloadingTemplate={list.isDownloadingTemplate}
                    isExportingStudents={list.isExportingStudents}
                    isPromoting={list.isPromoting}
                    isDeleting={list.isDeletingAll}
                  />
                )}
                <ListAddButton
                  permission='students.create'
                  id='add-student-button'
                  component={Link}
                  href='/apps/student/add'
                >
                  เพิ่มนักเรียน
                </ListAddButton>
              </>
            }
          />
        </Grid>
        <Grid size={12}>
          <TableHeader
            classrooms={list.classrooms}
            defaultClassroom={list.initClassroom}
            loading={list.loadingClassroom}
            onHandleChange={list.handleChangeClassroom}
            onHandleStudentId={list.handleStudentId}
            onSearchChange={list.handleSearchChange}
            onStatusChange={list.handleStatusChange}
            studentStatus={list.searchValue.studentStatus}
          />
          <Box id='student-list-data-grid'>
            {hasLoadError ? (
              <Alert
                severity='error'
                action={
                  <Button
                    color='inherit'
                    size='small'
                    onClick={() => {
                      if (list.isClassroomError) list.refetchClassrooms();
                      if (list.isStudentError) list.refetchStudents();
                    }}
                  >
                    ลองอีกครั้ง
                  </Button>
                }
              >
                {list.isClassroomError ? 'โหลดรายการห้องเรียนไม่สำเร็จ' : 'โหลดรายชื่อนักเรียนไม่สำเร็จ'}
              </Alert>
            ) : hasNoClassrooms ? (
              <Alert severity='info'>ยังไม่มีห้องเรียนในระบบ กรุณาเพิ่มห้องเรียนก่อนจัดการรายชื่อนักเรียน</Alert>
            ) : (
              <AppDataGrid
                fillHeight
                rows={students}
                columns={columns}
                loading={list.loadingStudent}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize, page: 0 },
                  },
                }}
                onPaginationModelChange={handlePaginationModelChange}
                localeText={{
                  ...THAI_GRID_PAGINATION,
                  noRowsLabel: hasFilter
                    ? 'ไม่พบนักเรียนที่ตรงกับเงื่อนไข ลองเปลี่ยนคำค้นหาหรือล้างตัวกรอง'
                    : 'ยังไม่มีนักเรียนในห้องเรียนนี้',
                }}
              />
            )}
          </Box>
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
