'use client';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import { HumanMaleBoard } from 'mdi-material-ui';
import { Fragment, lazy, Suspense, useCallback, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useResponsive } from '@/@core/hooks/useResponsive';
import { AppTeacherDataGrid } from '@/@core/components/data-grid/AppListDataGrid';
import { AppListCard, AppListCardHeader, type ListSummaryItem } from '@/@core/components/list-page';
import { toast } from 'react-toastify';

import TableHeader from '@/views/apps/teacher/list/TableHeader';
import DialogDeleteTeacher from '@/views/apps/admin/teacher/DialogDeleteTeacher';
import TeacherMobileCard from '@/views/apps/teacher/list/components/TeacherMobileCard';
import InfiniteScrollTrigger from '@/views/apps/teacher/list/components/InfiniteScrollTrigger';
import ConfirmDialog, { type ConfirmDialogOptions } from '@/@core/components/dialogs/ConfirmDialog';

import { useTeacherList } from '@/views/apps/teacher/list/hooks/useTeacherList';
import { getColumns } from '@/views/apps/teacher/list/utils/getColumns';
import { ITEMS_PER_PAGE, PAGE_SIZE_OPTIONS } from '@/views/apps/teacher/list/constants';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import {
  fetchAllTeachers,
  useImportTeachers,
  useResetMfaForAdmin,
  useResetPasskeyForAdmin,
  type TeacherImportResult,
} from '@/hooks/queries';
import ConfirmResetDialog from '@/views/apps/user/view/ConfirmResetDialog';
import { type Teacher, getFullName } from '@/views/apps/teacher/list/utils/teacherUtils';

const loadAddTeacherDrawer = () => import('@/views/apps/teacher/list/AddUserDrawer');
const loadAddClassroomDrawer = () => import('@/views/apps/teacher/list/AddClassroomDrawer');
const loadDialogEditUserInfo = () => import('@/views/apps/admin/teacher/DialogEditUserInfo');
const loadResetPasswordDialog = () => import('@/views/apps/admin/teacher/ResetPasswordDialog');

const AddTeacherDrawer = lazy(loadAddTeacherDrawer);
const SidebarAddClassroom = lazy(loadAddClassroomDrawer);
const DialogEditUserInfo = lazy(loadDialogEditUserInfo);
const ResetPasswordDialog = lazy(loadResetPasswordDialog);

const preloadAddTeacherDrawer = () => {
  void loadAddTeacherDrawer();
};

const preloadAddClassroomDrawer = () => {
  void loadAddClassroomDrawer();
};

const preloadRowDialogs = () => {
  void loadDialogEditUserInfo();
  void loadResetPasswordDialog();
  void loadAddClassroomDrawer();
};

const DialogLoadingFallback = () => (
  <Box
    role='status'
    sx={{
      position: 'fixed',
      inset: 0,
      zIndex: (theme) => theme.zIndex.modal - 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: (theme) => alpha(theme.palette.common.black, 0.32),
    }}
  >
    <Box component='span' sx={visuallyHidden}>
      กำลังเปิดหน้าต่าง
    </Box>
    <CircularProgress />
  </Box>
);

const ListStatus = ({ message }: { message: string }) => (
  <Box component='span' role='status' sx={visuallyHidden}>
    {message}
  </Box>
);

const getMobileListStatus = (isLoading: boolean, displayedCount: number, totalCount: number): string => {
  if (isLoading) return 'กำลังโหลดรายชื่อครู';
  if (totalCount === 0) return 'ไม่มีข้อมูลครู';

  return `แสดงครู ${displayedCount} จาก ${totalCount} คน`;
};

const PAGINATION_ARIA_LABELS: Record<'first' | 'previous' | 'next' | 'last', string> = {
  first: 'ไปหน้าแรก',
  previous: 'ไปหน้าก่อนหน้า',
  next: 'ไปหน้าถัดไป',
  last: 'ไปหน้าสุดท้าย',
};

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

const getErrorMessage = (error: any, fallback: string) => {
  if (typeof error?.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  if (typeof error?.message === 'string') {
    return error.message;
  }

  return fallback;
};

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== 'string') {
        reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
        return;
      }

      const [, base64] = result.split(',');
      resolve(base64 || '');
    };

    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
    reader.readAsDataURL(file);
  });

const formatExportBirthDate = (value?: Date | string | null) => {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toISOString().slice(0, 10);
};

const TeacherListPage = () => {
  const { isMobile, isTablet } = useResponsive();
  const theme = useTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importResult, setImportResult] = useState<TeacherImportResult | null>(null);
  const [isImportResultOpen, setIsImportResultOpen] = useState(false);

  const {
    // State
    searchValue,
    page,
    pageSize,
    addUserOpen,
    addClassroomOpen,
    openDialogEdit,
    openDialogDelete,
    openChangePassword,
    openResetLoginDays,
    currentTeacher,
    teachers,
    totalCount,
    allTeacherCount,
    activeTeacherCount,
    classroomAssignedCount,
    hasNextPage,
    isFetchingNextPage,
    isSubmittingClassroom,
    isLoadingTeachers,
    isLoadError,
    isResettingLoginDays,
    isAdmin,
    defaultValue,

    // Actions
    handlePaginationModelChange,
    handleFilter,
    toggleAddUserDrawer,
    toggleAddClassroomDrawer,
    onSubmittedClassroom,
    handleEdit,
    handleDelete,
    handleChangePassword,
    handleOpenResetLoginDays,
    onHandleEditClose,
    onHandleChangePasswordClose,
    handleDeleteClose,
    handleResetLoginDaysClose,
    handleEditTeacher,
    handleChangePasswordTeacher,
    onHandleAddTeacher,
    handleDeleteConfirm,
    handleResetLoginDaysConfirm,
    handleAddClassroom,
    handleLoadMore,
    refreshTeachers,
    retryLoadTeachers,
  } = useTeacherList();
  const { mutate: importTeachers, isPending: isImporting } = useImportTeachers();
  const resetMfaMutation = useResetMfaForAdmin();
  const resetPasskeyMutation = useResetPasskeyForAdmin();
  const [resetTarget, setResetTarget] = useState<{ teacher: Teacher; type: 'mfa' | 'passkey' } | null>(null);

  const handleResetMfa = useCallback((teacher: Teacher) => setResetTarget({ teacher, type: 'mfa' }), []);
  const handleResetPasskey = useCallback((teacher: Teacher) => setResetTarget({ teacher, type: 'passkey' }), []);

  const handleConfirmSecurityReset = async () => {
    if (!resetTarget) return;
    const { teacher, type } = resetTarget;
    const mutation = type === 'mfa' ? resetMfaMutation : resetPasskeyMutation;
    try {
      await mutation.mutateAsync(teacher.id);
      toast.success(type === 'mfa' ? 'รีเซ็ต MFA สำเร็จ ผู้ใช้จะต้องเข้าสู่ระบบใหม่' : 'รีเซ็ต Passkey สำเร็จ ผู้ใช้จะต้องเข้าสู่ระบบใหม่');
      setResetTarget(null);
      refreshTeachers();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'เกิดข้อผิดพลาดในการรีเซ็ต'));
    }
  };
  const importToolIsBusy = isDownloadingTemplate || isExporting || isImporting;
  const teacherSummaryItems = useMemo<ListSummaryItem[]>(
    () => [
      { label: 'เปิดใช้งาน', value: activeTeacherCount ?? '...', color: 'success' },
      { label: 'มีห้องที่ปรึกษา', value: classroomAssignedCount ?? '...', color: 'primary' },
      {
        label: importToolIsBusy ? 'กำลังประมวลผลไฟล์' : 'พร้อมนำเข้าไฟล์',
        value: importToolIsBusy ? '...' : '.xlsx',
        color: 'warning',
      },
    ],
    [activeTeacherCount, classroomAssignedCount, importToolIsBusy],
  );
  const resetLoginDaysDialogOptions = useMemo<ConfirmDialogOptions>(() => {
    return {
      title: 'ยืนยันการรีเซตวันเข้าใช้งานทั้งหมด',
      message: allTeacherCount
        ? `ระบบจะล้างประวัติวันเข้าใช้งานของครู / บุคลากรทั้งหมด ${allTeacherCount} คน และเริ่มนับใหม่ตั้งแต่การล็อกอินครั้งถัดไป`
        : 'ระบบจะล้างประวัติวันเข้าใช้งานของครู / บุคลากรทั้งหมด และเริ่มนับใหม่ตั้งแต่การล็อกอินครั้งถัดไป',
      severity: 'warning',
      confirmText: 'รีเซตทั้งหมด',
      cancelText: 'ยกเลิก',
      showWarning: true,
      warningMessage: 'การดำเนินการนี้จะล้างสถิติวันเข้าใช้งานของครูทุกคนพร้อมกัน และไม่สามารถกู้ค่าที่ลบไปแล้วกลับมาได้',
    };
  }, [allTeacherCount]);

  // ** Memoized Columns
  const columns = useMemo(
    () =>
      getColumns({
        isMobile: !!isMobile,
        handleEdit,
        handleDelete,
        handleChangePassword,
        handleResetMfa,
        handleResetPasskey,
        isAdmin,
        onAddClassroom: handleAddClassroom,
        onAddClassroomIntent: preloadAddClassroomDrawer,
        onRowMenuOpen: preloadRowDialogs,
        theme,
      }),
    [
      handleEdit,
      handleDelete,
      handleChangePassword,
      handleResetMfa,
      handleResetPasskey,
      isAdmin,
      handleAddClassroom,
      isMobile,
      theme,
    ],
  );

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloadingTemplate(true);
      const { data } = await httpClient.get(`${authConfig.teacherEndpoint}/download-template`, {
        responseType: 'arraybuffer',
      });

      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'teacher_template.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถดาวน์โหลด template ได้'));
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleExport = async () => {
    if (totalCount === 0) {
      toast.warning('ไม่มีข้อมูลครู/บุคลากรสำหรับ export');
      return;
    }

    try {
      setIsExporting(true);
      // ตารางเก็บได้แค่หน้าที่เปิดอยู่ จึงขอครูที่ตรงกับคำค้นหาทุกคนจาก server ตอน export
      const [XLSX, exportTeachers] = await Promise.all([import('xlsx'), fetchAllTeachers<Teacher>(searchValue.trim())]);

      if (exportTeachers.length === 0) {
        toast.warning('ไม่มีข้อมูลครู/บุคลากรสำหรับ export');
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(
        exportTeachers.map((teacher) => ({
          ชื่อผู้ใช้: teacher.user?.username || '',
          รหัสครู: teacher.teacherId || '',
          คำนำหน้า: teacher.user?.account?.title || '',
          ชื่อ: teacher.user?.account?.firstName || '',
          นามสกุล: teacher.user?.account?.lastName || '',
          เลขบัตรประชาชน: teacher.user?.account?.idCard || '',
          วันเกิด: formatExportBirthDate(teacher.user?.account?.birthDate),
          อีเมล: teacher.user?.email || '',
          เบอร์โทร: teacher.user?.account?.phone || '',
          ตำแหน่ง: teacher.jobTitle || '',
          วิทยฐานะ: teacher.academicStanding || '',
          สถานะ: teacher.status === 'inactive' ? 'ปิดใช้งาน' : 'เปิดใช้งาน',
        })),
      );
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'ครูและบุคลากร');
      XLSX.writeFile(workbook, `teachers_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถ export ข้อมูลครู/บุคลากรได้'));
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = '';

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith('.xlsx')) {
      toast.error('รองรับเฉพาะไฟล์ .xlsx');
      return;
    }

    try {
      const file = await fileToBase64(selectedFile);

      importTeachers(
        { file },
        {
          onSuccess: (result) => {
            setImportResult(result);
            setIsImportResultOpen(true);

            if (result.failed > 0 || result.imported === 0) {
              toast.warning(result.message);
              return;
            }

            toast.success(result.message);
          },
          onError: (error) => {
            const _error: any = error;
            toast.error(getErrorMessage(_error, 'ไม่สามารถนำเข้าข้อมูลครู/บุคลากรได้'));
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถอ่านไฟล์นำเข้าได้'));
    }
  };

  return (
    <Fragment>
      <Grid container spacing={{ xs: 3, md: 5 }} id='teacher-list-container'>
        <Grid size={12}>
          <AppListCard id='teacher-list-card'>
            <AppListCardHeader
              id='teacher-list-card-header'
              titleComponent='h1'
              icon={<HumanMaleBoard />}
              title='ครู / บุคลากร'
              count={totalCount}
              countUnit='คน'
              description='ค้นหา จัดการ และนำเข้าข้อมูลครู/บุคลากรได้จากแผงเดียว'
              summaryItems={teacherSummaryItems}
            />
            <TableHeader
              value={searchValue}
              handleFilter={handleFilter}
              onAddIntent={preloadAddTeacherDrawer}
              toggle={toggleAddUserDrawer}
              onDownloadTemplate={handleDownloadTemplate}
              onResetLoginDays={handleOpenResetLoginDays}
              onExport={handleExport}
              onImportClick={handleImportClick}
              isDownloadingTemplate={isDownloadingTemplate}
              isResettingLoginDays={isResettingLoginDays}
              isExporting={isExporting}
              isImporting={isImporting}
              canExport={totalCount > 0}
              showResetLoginDays={isAdmin}
              canResetLoginDays={isAdmin && allTeacherCount !== 0}
            />
            {isLoadError ? (
              <TeacherListLoadError onRetry={retryLoadTeachers} />
            ) : isMobile ? (
              <Box
                id='teacher-mobile-list-container'
                aria-busy={isLoadingTeachers}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  px: { xs: 2, sm: 3 },
                  py: { xs: 2, sm: 3 },
                  backgroundColor: (theme) =>
                    alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.04 : 0.025),
                }}
              >
                <ListStatus message={getMobileListStatus(isLoadingTeachers, teachers.length, totalCount)} />
                {isLoadingTeachers ? (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      p: 6,
                      borderRadius: 3,
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                    }}
                  >
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                      กำลังโหลด...
                    </Typography>
                  </Box>
                ) : teachers.length === 0 ? (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      p: 6,
                      borderRadius: 3,
                      border: (theme) => `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                      bgcolor: (theme) => alpha(theme.palette.warning.main, 0.06),
                    }}
                  >
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                      ไม่มีข้อมูล
                    </Typography>
                  </Box>
                ) : (
                  <>
                    {teachers.map((teacher, index) => (
                      <TeacherMobileCard
                        key={teacher.id}
                        teacher={teacher}
                        deferRender={index >= ITEMS_PER_PAGE}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onChangePassword={handleChangePassword}
                        onResetMfa={handleResetMfa}
                        onResetPasskey={handleResetPasskey}
                        isAdmin={isAdmin}
                        onAddClassroom={handleAddClassroom}
                        onMenuOpen={preloadRowDialogs}
                      />
                    ))}
                    {hasNextPage && <InfiniteScrollTrigger onLoadMore={handleLoadMore} itemCount={teachers.length} />}
                    {isFetchingNextPage && (
                      <Box role='status' sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
                        <CircularProgress size={20} />
                        <Box component='span' sx={visuallyHidden}>
                          กำลังโหลดครูเพิ่มเติม
                        </Box>
                      </Box>
                    )}
                  </>
                )}
              </Box>
            ) : (
              <Box
                id='teacher-data-grid-container'
                aria-busy={isLoadingTeachers}
                sx={{
                  '& .MuiDataGrid-root': { minHeight: 440 },
                  // ธีมปิดเส้นขอบ focus ของช่องตารางไว้ ผู้ใช้คีย์บอร์ดจึงไม่เห็นว่าอยู่ช่องไหน (&& เพิ่ม specificity ให้ชนะธีม)
                  '&& .MuiDataGrid-cell:focus-visible, && .MuiDataGrid-columnHeader:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'text.primary',
                    outlineOffset: '-2px',
                  },
                }}
              >
                <ListStatus message={isLoadingTeachers ? 'กำลังโหลดรายชื่อครู' : ''} />
                <AppTeacherDataGrid
                  aria-labelledby='teacher-list-card-header-title'
                  disableColumnMenu
                  paginationMode='server'
                  rowCount={totalCount}
                  paginationModel={{ page, pageSize }}
                  onPaginationModelChange={handlePaginationModelChange}
                  rows={teachers}
                  loading={isLoadingTeachers}
                  getRowHeight={() => 'auto'}
                  columns={columns as any}
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                  disableRowSelectionOnClick
                  localeText={{ noRowsLabel: 'ไม่มีข้อมูล' }}
                  slotProps={{
                    // v8 ส่ง prop ของแถบแบ่งหน้าผ่าน basePagination เท่านั้น ส่วน slot pagination เป็นตัว GridPagination ที่ไม่รับ prop
                    basePagination: {
                      labelRowsPerPage: 'แถวต่อหน้า',
                      labelDisplayedRows: ({ from, to, count }) =>
                        `${from}–${to} จาก ${count !== -1 ? count : `มากกว่า ${to}`}`,
                      getItemAriaLabel: (type) => PAGINATION_ARIA_LABELS[type],
                    },
                  }}
                  sx={{
                    '& .MuiDataGrid-cell': {
                      fontSize: isTablet ? '0.8rem' : '0.875rem',
                      px: isTablet ? 1.5 : 2.5,
                      py: isTablet ? 1.25 : 2,
                    },
                    '& .MuiDataGrid-columnHeader': {
                      fontSize: isTablet ? '0.8rem' : '0.875rem',
                      px: isTablet ? 1.5 : 2.5,
                      py: 1.5,
                    },
                  }}
                />
              </Box>
            )}
          </AppListCard>
        </Grid>
        {addUserOpen && (
          <Suspense fallback={<DialogLoadingFallback />}>
            <AddTeacherDrawer
              open={addUserOpen}
              toggle={toggleAddUserDrawer}
              data={teachers}
              onSubmitForm={onHandleAddTeacher}
            />
          </Suspense>
        )}
        {addClassroomOpen && (
          <Suspense fallback={<DialogLoadingFallback />}>
            <SidebarAddClassroom
              open={addClassroomOpen}
              toggle={toggleAddClassroomDrawer}
              onSubmitted={onSubmittedClassroom}
              defaultValues={defaultValue}
              isSubmitting={isSubmittingClassroom}
            />
          </Suspense>
        )}
      </Grid>
      {openDialogEdit && (
        <Suspense fallback={<DialogLoadingFallback />}>
          <Box id='teacher-edit-dialog-container'>
            <DialogEditUserInfo
              show={openDialogEdit}
              data={currentTeacher}
              onClose={onHandleEditClose}
              onSubmitForm={handleEditTeacher}
            />
          </Box>
        </Suspense>
      )}
      {openChangePassword && (
        <Suspense fallback={<DialogLoadingFallback />}>
          <Box id='teacher-change-password-dialog-container'>
            <ResetPasswordDialog
              show={openChangePassword}
              data={currentTeacher}
              onClose={onHandleChangePasswordClose}
              onSubmitForm={handleChangePasswordTeacher}
            />
          </Box>
        </Suspense>
      )}
      <ConfirmResetDialog
        dialogId='teacher-reset-mfa'
        open={resetTarget?.type === 'mfa'}
        title={`รีเซ็ต MFA ของ ${resetTarget?.teacher ? getFullName(resetTarget.teacher) : ''}`}
        description='การรีเซ็ตจะลบรหัส TOTP และรหัสสำรองทั้งหมดของผู้ใช้รายนี้ ผู้ใช้จะต้องตั้งค่า MFA ใหม่อีกครั้ง'
        warning='ผู้ใช้จะถูกออกจากระบบทันทีและต้องเข้าสู่ระบบใหม่'
        confirmText='ยืนยันรีเซ็ต MFA'
        loading={resetMfaMutation.isPending}
        onConfirm={handleConfirmSecurityReset}
        onClose={() => setResetTarget(null)}
      />
      <ConfirmResetDialog
        dialogId='teacher-reset-passkey'
        open={resetTarget?.type === 'passkey'}
        title={`รีเซ็ต Passkey ของ ${resetTarget?.teacher ? getFullName(resetTarget.teacher) : ''}`}
        description='การรีเซ็ตจะลบ passkey ทั้งหมดของผู้ใช้รายนี้ ผู้ใช้จะต้องลงทะเบียน passkey ใหม่อีกครั้ง'
        warning='ผู้ใช้จะถูกออกจากระบบทันทีและต้องเข้าสู่ระบบใหม่'
        confirmText='ยืนยันรีเซ็ต Passkey'
        loading={resetPasskeyMutation.isPending}
        onConfirm={handleConfirmSecurityReset}
        onClose={() => setResetTarget(null)}
      />
      {openDialogDelete && (
        <Box id='teacher-delete-dialog-container'>
          <DialogDeleteTeacher
            data={currentTeacher}
            onClose={handleDeleteClose}
            onSubmitted={handleDeleteConfirm}
            open={openDialogDelete}
          />
        </Box>
      )}
      <ConfirmDialog
        open={openResetLoginDays}
        options={resetLoginDaysDialogOptions}
        onClose={handleResetLoginDaysClose}
        onConfirm={handleResetLoginDaysConfirm}
        isConfirming={isResettingLoginDays}
      />
      <Dialog
        id='teacher-import-result-dialog'
        open={isImportResultOpen}
        fullWidth
        maxWidth='sm'
        aria-labelledby='teacher-import-result-title'
        onClose={() => setIsImportResultOpen(false)}
      >
        <DialogTitle id='teacher-import-result-title'>ผลการนำเข้าข้อมูลครูและบุคลากร</DialogTitle>
        <DialogContent>
          {importResult && (
            <>
              <Alert
                severity={importResult.failed > 0 || importResult.imported === 0 ? 'warning' : 'success'}
                sx={{ mb: 4 }}
              >
                <AlertTitle>
                  {importResult.failed > 0 || importResult.imported === 0 ? 'นำเข้าเสร็จบางส่วน' : 'นำเข้าสำเร็จ'}
                </AlertTitle>
                {importResult.message}
              </Alert>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
                  gap: 2,
                  mb: 4,
                }}
              >
                {[
                  { label: 'ทั้งหมด', value: importResult.total, color: 'primary' },
                  { label: 'สำเร็จ', value: importResult.imported, color: 'success' },
                  { label: 'อัปเดต', value: importResult.updated, color: 'info' },
                  {
                    label: 'ไม่สำเร็จ',
                    value: importResult.failed,
                    color: importResult.failed > 0 ? 'error' : 'secondary',
                  },
                ].map(({ label, value, color }) => (
                  <Box
                    key={label}
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      border: (theme) =>
                        `1px solid ${alpha(theme.palette[color as 'primary' | 'success' | 'info' | 'error' | 'secondary'].main, theme.palette.mode === 'dark' ? 0.28 : 0.18)}`,
                      bgcolor: (theme) =>
                        alpha(
                          theme.palette[color as 'primary' | 'success' | 'info' | 'error' | 'secondary'].main,
                          theme.palette.mode === 'dark' ? 0.1 : 0.07,
                        ),
                      textAlign: 'center',
                    }}
                  >
                    <Typography variant='h5' sx={{ fontWeight: 800, color: `${color}.dark`, lineHeight: 1.2 }}>
                      {value}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                      {label}
                    </Typography>
                  </Box>
                ))}
              </Box>

              {importResult.errors.length > 0 && (
                <Box>
                  <Typography variant='subtitle2' sx={{ mb: 2 }}>
                    รายการที่นำเข้าไม่สำเร็จ
                  </Typography>
                  <Box
                    sx={{
                      maxHeight: 260,
                      overflowY: 'auto',
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                      borderRadius: 1,
                    }}
                  >
                    <List disablePadding dense>
                      {importResult.errors.map((error) => (
                        <ListItem key={`${error.row}-${error.message}`} divider>
                          <ListItemText primary={`แถว ${error.row}`} secondary={error.message} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </Box>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5, pt: 1 }}>
          <Button
            id='teacher-import-result-close-button'
            variant='contained'
            onClick={() => setIsImportResultOpen(false)}
          >
            ปิด
          </Button>
        </DialogActions>
      </Dialog>
      <input
        id='teacher-import-file-input'
        ref={fileInputRef}
        hidden
        type='file'
        accept='.xlsx'
        aria-label='เลือกไฟล์ Excel สำหรับนำเข้าข้อมูลครู'
        onChange={handleImportFile}
      />
    </Fragment>
  );
};

TeacherListPage.acl = {
  action: 'read',
  subject: 'teacher-list-pages',
};

export default TeacherListPage;
