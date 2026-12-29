'use client';

import { useMay } from '@/hooks/useMay';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';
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
import { AccountPlusOutline } from '@/@core/components/icon/lucide';

interface TeacherStatSummary {
  label: string;
  value: number | string;
  dotColor?: 'success.main' | 'info.main';
  isLoading: boolean;
}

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

  const teacherSummaryItems = useMemo<TeacherStatSummary[]>(
    () => [
      { label: 'ทั้งหมด', value: totalCount, isLoading: isTotalLoading },
      {
        label: 'เปิดใช้งาน',
        value: activeTeacherCount ?? '-',
        dotColor: 'success.main',
        isLoading: isLoadingStats,
      },
      {
        label: 'มีห้องที่ปรึกษา',
        value: classroomAssignedCount ?? '-',
        dotColor: 'info.main',
        isLoading: isLoadingStats,
      },
    ],
    [activeTeacherCount, classroomAssignedCount, isLoadingStats, isTotalLoading, totalCount],
  );

  return (
    <Fragment>
      <Box id='teacher-list-container' sx={{ minWidth: 0 }}>
        {/* คงหัวข้อระดับ 1 ไว้สำหรับ screen reader และ aria-labelledby โดยไม่แสดงซ้ำกับ App Bar */}
        <Box id='teacher-list-header-title' component='h1' sx={visuallyHidden}>
          ครู / บุคลากร
        </Box>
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
          primaryAction={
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
        {!list.isLoadError && (
          <Stack
            id='teacher-list-header'
            direction='row'
            divider={<Divider orientation='vertical' flexItem sx={{ height: 14, alignSelf: 'center' }} />}
            sx={{
              flexWrap: 'wrap',
              alignItems: 'center',
              columnGap: 3,
              rowGap: 1.5,
              mb: 3,
            }}
            aria-live='polite'
          >
            {teacherSummaryItems.map((stat) => (
              <Stack key={stat.label} direction='row' spacing={1.5} sx={{ alignItems: 'center' }}>
                {stat.dotColor && (
                  <Box
                    aria-hidden='true'
                    sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: stat.dotColor, flexShrink: 0 }}
                  />
                )}
                <Typography component='span' variant='body2' color='text.secondary'>
                  {stat.label}
                </Typography>
                {stat.isLoading ? (
                  <Skeleton role='status' aria-label={`กำลังโหลดจำนวน${stat.label}`} width={32} height={20} />
                ) : (
                  <Typography
                    component='span'
                    variant='body2'
                    sx={{ fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {typeof stat.value === 'number' ? stat.value.toLocaleString('th-TH') : stat.value}
                  </Typography>
                )}
              </Stack>
            ))}
          </Stack>
        )}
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
      </Box>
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
