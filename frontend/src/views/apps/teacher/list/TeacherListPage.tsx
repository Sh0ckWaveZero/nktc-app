'use client';

import { useMay } from '@/hooks/useMay';
import PageHeader from '@/@core/components/page-header';
import type { PageStat } from '@/@core/components/page-header';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { Fragment, useMemo, useRef } from 'react';
import TableHeader from '@/views/apps/teacher/list/TableHeader';
import TeacherGrid from '@/views/apps/teacher/list/components/TeacherGrid';
import TeacherImportResultDialog from '@/views/apps/teacher/list/components/TeacherImportResultDialog';
import TeacherListDialogs from '@/views/apps/teacher/list/components/TeacherListDialogs';
import { useTeacherList } from '@/views/apps/teacher/list/hooks/useTeacherList';
import { useTeacherSpreadsheet } from '@/views/apps/teacher/list/hooks/useTeacherSpreadsheet';
import { getErrorMessage } from '@/views/apps/teacher/list/utils/getErrorMessage';
import { preloadAddTeacherDrawer } from '@/views/apps/teacher/list/utils/lazyDialogs';
import { type Teacher, getFullName } from '@/views/apps/teacher/list/utils/teacherUtils';
import SecurityResetDialogs from '@/views/apps/user/view/components/SecurityResetDialogs';
import { useSecurityReset } from '@/views/apps/user/view/hooks/useSecurityReset';
import AppListCard from '@/@core/components/list-page/AppListCard';
import { ListAddButton } from '@/@core/components/toolbar';
import {
  AccountCheck,
  AccountPlusOutline,
  GoogleClassroom,
  HumanMaleBoard,
  AccountGroup,
} from '@/@core/components/icon/lucide';

const TeacherListLoadError = ({ onRetry }: { onRetry: () => void }) => (
  <Box sx={{ px: { xs: 3, sm: 4, lg: 5 }, py: 6, textAlign: 'center' }}>
    <Alert severity='error' sx={{ justifyContent: 'center', mb: 3, textAlign: 'left' }}>
      <AlertTitle>โหลดรายชื่อไม่สำเร็จ</AlertTitle>
      ตรวจสอบการเชื่อมต่อ แล้วลองใหม่
    </Alert>
    <Button id='retry-teacher-list-button' variant='contained' onClick={onRetry}>
      ลองใหม่
    </Button>
  </Box>
);

const getResetErrorMessage = (error: unknown) => getErrorMessage(error, 'เกิดข้อผิดพลาดในการรีเซ็ต');

const TeacherListPage = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const list = useTeacherList();
  const mayUpdate = useMay('teachers.update');
  const { searchValue, totalCount, allTeacherCount, activeTeacherCount, classroomAssignedCount } = list;
  const spreadsheet = useTeacherSpreadsheet({ searchValue, totalCount });
  const securityReset = useSecurityReset<Teacher>({
    onSuccess: list.refreshTeachers,
    getErrorMessage: getResetErrorMessage,
  });
  const resetTeacherName = securityReset.resetTarget ? getFullName(securityReset.resetTarget.account) : '';

  const isTotalLoading = list.isLoadingTeachers && totalCount === 0;
  const { isLoadingStats } = list;

  const teacherSummaryItems = useMemo<PageStat[]>(
    () => [
      { label: 'ทั้งหมด', value: totalCount, icon: <AccountGroup />, color: 'primary', isLoading: isTotalLoading },
      {
        label: 'เปิดใช้งาน',
        value: activeTeacherCount ?? '-',
        icon: <AccountCheck />,
        color: 'success',
        isLoading: isLoadingStats,
      },
      {
        label: 'มีห้องที่ปรึกษา',
        value: classroomAssignedCount ?? '-',
        icon: <GoogleClassroom />,
        color: 'info',
        isLoading: isLoadingStats,
      },
    ],
    [activeTeacherCount, classroomAssignedCount, isLoadingStats, isTotalLoading, totalCount],
  );

  return (
    <Fragment>
      <Grid container spacing={{ xs: 4, md: 6 }} id='teacher-list-container'>
        <Grid size={12}>
          <PageHeader
            id='teacher-list-header'
            title='ครู / บุคลากร'
            icon={<HumanMaleBoard />}
            stats={list.isLoadError ? [] : teacherSummaryItems}
            actions={
              <ListAddButton
                permission='teachers.create'
                id='add-teacher-button'
                onClick={list.toggleAddUserDrawer}
                onMouseEnter={preloadAddTeacherDrawer}
                onFocus={preloadAddTeacherDrawer}
                onTouchStart={preloadAddTeacherDrawer}
                startIcon={<AccountPlusOutline />}
              >
                เพิ่มครู / บุคลากร
              </ListAddButton>
            }
          />
        </Grid>
        <Grid size={12}>
          <TableHeader
            value={searchValue}
            handleFilter={list.handleFilter}
            onDownloadTemplate={spreadsheet.handleDownloadTemplate}
            onResetLoginDays={list.handleOpenResetLoginDays}
            onExport={spreadsheet.handleExport}
            onImportClick={() => fileInputRef.current?.click()}
            isDownloadingTemplate={spreadsheet.isDownloadingTemplate}
            isResettingLoginDays={list.isResettingLoginDays}
            isExporting={spreadsheet.isExporting}
            isImporting={spreadsheet.isImporting}
            canExport={totalCount > 0}
            showResetLoginDays={mayUpdate}
            canResetLoginDays={mayUpdate && allTeacherCount !== 0}
          />
          {list.isLoadError ? (
            <AppListCard id='teacher-list-error-card'>
              <TeacherListLoadError onRetry={list.retryLoadTeachers} />
            </AppListCard>
          ) : (
            <TeacherGrid
              list={list}
              onResetMfa={securityReset.openMfaReset}
              onResetPasskey={securityReset.openPasskeyReset}
            />
          )}
        </Grid>
      </Grid>
      <TeacherListDialogs list={list} />
      <SecurityResetDialogs
        idPrefix='teacher'
        subject='ผู้ใช้'
        openType={securityReset.resetTarget?.type}
        mfaTitle={`รีเซ็ต MFA ของ ${resetTeacherName}`}
        passkeyTitle={`รีเซ็ต Passkey ของ ${resetTeacherName}`}
        isResettingMfa={securityReset.isResettingMfa}
        isResettingPasskey={securityReset.isResettingPasskey}
        onConfirm={securityReset.confirmReset}
        onClose={securityReset.closeReset}
      />
      <TeacherImportResultDialog
        open={spreadsheet.isImportResultOpen}
        result={spreadsheet.importResult}
        onClose={spreadsheet.closeImportResult}
      />
      <input
        id='teacher-import-file-input'
        ref={fileInputRef}
        hidden
        type='file'
        accept='.xlsx'
        aria-label='เลือกไฟล์ Excel สำหรับนำเข้าข้อมูลครู'
        onChange={spreadsheet.handleImportFile}
      />
    </Fragment>
  );
};

TeacherListPage.acl = {
  action: 'read',
  subject: 'teacher-list-pages',
};

export default TeacherListPage;
