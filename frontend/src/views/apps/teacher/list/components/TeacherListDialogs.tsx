import { Suspense } from 'react';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';

import FallbackSpinner from '@/@core/components/spinner';
import ConfirmDialog, { type ConfirmDialogOptions } from '@/@core/components/dialogs/ConfirmDialog';
import DialogDeleteTeacher from '@/views/apps/admin/teacher/DialogDeleteTeacher';
import type { useTeacherList } from '@/views/apps/teacher/list/hooks/useTeacherList';
import {
  AddTeacherDrawer,
  DialogEditUserInfo,
  ResetPasswordDialog,
  SidebarAddClassroom,
} from '@/views/apps/teacher/list/utils/lazyDialogs';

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
    <FallbackSpinner compact />
  </Box>
);

const getResetLoginDaysOptions = (allTeacherCount?: number): ConfirmDialogOptions => {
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
};

const TeacherListDialogs = ({ list }: { list: ReturnType<typeof useTeacherList> }) => (
  <>
    {list.addUserOpen && (
      <Suspense fallback={<DialogLoadingFallback />}>
        <AddTeacherDrawer
          open={list.addUserOpen}
          toggle={list.toggleAddUserDrawer}
          data={list.teachers}
          onSubmitForm={list.onHandleAddTeacher}
        />
      </Suspense>
    )}
    {list.addClassroomOpen && (
      <Suspense fallback={<DialogLoadingFallback />}>
        <SidebarAddClassroom
          open={list.addClassroomOpen}
          toggle={list.toggleAddClassroomDrawer}
          onSubmitted={list.onSubmittedClassroom}
          defaultValues={list.defaultValue}
          isSubmitting={list.isSubmittingClassroom}
        />
      </Suspense>
    )}
    {list.openDialogEdit && (
      <Suspense fallback={<DialogLoadingFallback />}>
        <Box id='teacher-edit-dialog-container'>
          <DialogEditUserInfo
            show={list.openDialogEdit}
            data={list.currentTeacher}
            onClose={list.onHandleEditClose}
            onSubmitForm={list.handleEditTeacher}
          />
        </Box>
      </Suspense>
    )}
    {list.openChangePassword && (
      <Suspense fallback={<DialogLoadingFallback />}>
        <Box id='teacher-change-password-dialog-container'>
          <ResetPasswordDialog
            show={list.openChangePassword}
            data={list.currentTeacher}
            onClose={list.onHandleChangePasswordClose}
            onSubmitForm={list.handleChangePasswordTeacher}
          />
        </Box>
      </Suspense>
    )}
    {list.openDialogDelete && (
      <Box id='teacher-delete-dialog-container'>
        <DialogDeleteTeacher
          data={list.currentTeacher}
          onClose={list.handleDeleteClose}
          onSubmitted={list.handleDeleteConfirm}
          open={list.openDialogDelete}
        />
      </Box>
    )}
    <ConfirmDialog
      open={list.openResetLoginDays}
      options={getResetLoginDaysOptions(list.allTeacherCount)}
      onClose={list.handleResetLoginDaysClose}
      onConfirm={list.handleResetLoginDaysConfirm}
      isConfirming={list.isResettingLoginDays}
    />
  </>
);

export default TeacherListDialogs;
