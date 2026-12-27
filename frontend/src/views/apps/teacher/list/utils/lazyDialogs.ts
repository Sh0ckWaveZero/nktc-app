import { lazy } from 'react';

const loadAddTeacherDrawer = () => import('@/views/apps/teacher/list/AddUserDrawer');
const loadAddClassroomDrawer = () => import('@/views/apps/teacher/list/AddClassroomDrawer');
const loadDialogEditUserInfo = () => import('@/views/apps/admin/teacher/DialogEditUserInfo');
const loadResetPasswordDialog = () => import('@/views/apps/admin/teacher/ResetPasswordDialog');

export const AddTeacherDrawer = lazy(loadAddTeacherDrawer);
export const SidebarAddClassroom = lazy(loadAddClassroomDrawer);
export const DialogEditUserInfo = lazy(loadDialogEditUserInfo);
export const ResetPasswordDialog = lazy(loadResetPasswordDialog);

export const preloadAddTeacherDrawer = () => {
  void loadAddTeacherDrawer();
};

export const preloadAddClassroomDrawer = () => {
  void loadAddClassroomDrawer();
};

export const preloadRowDialogs = () => {
  void loadDialogEditUserInfo();
  void loadResetPasswordDialog();
  void loadAddClassroomDrawer();
};
