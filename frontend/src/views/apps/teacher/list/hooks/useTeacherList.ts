import { useCallback, useMemo, useState } from 'react';
import { useTeacherStore, useUserStore } from '@/store/index';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { shallow } from 'zustand/shallow';
import { toast } from 'react-toastify';
import { generateErrorMessages } from '@/utils/event';
import { useCachedClassrooms } from '@/hooks/queries/useClassrooms';
import { Classroom } from '@/types/apps/teacherTypes';
import { ResetPasswordByAdminRequest } from '@/types/apps/userTypes';
import {
  Teacher,
  getClassroomDefaultValues,
  UpdateClassroomInfo,
  AddTeacherInfo,
  UpdateTeacherBody,
} from '../utils/teacherUtils';
import { useTeacherCollection } from './useTeacherCollection';

export const useTeacherList = () => {
  // ** Local State
  const [addUserOpen, setAddUserOpen] = useState<boolean>(false);
  const [addClassroomOpen, setAddClassroomOpen] = useState<boolean>(false);
  const [currentData, setCurrentData] = useState<Teacher | null>(null);
  const [openDialogEdit, setOpenDialogEdit] = useState(false);
  const [openDialogDelete, setOpenDialogDelete] = useState(false);
  const [openChangePassword, setOpenChangePassword] = useState(false);
  const [openResetLoginDays, setOpenResetLoginDays] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState<Teacher | null>(null);
  const [isSubmittingClassroom, setIsSubmittingClassroom] = useState(false);
  const [isResettingLoginDays, setIsResettingLoginDays] = useState(false);

  // ** Data
  const {
    searchValue,
    teachers,
    totalCount,
    allTeacherCount,
    activeTeacherCount,
    classroomAssignedCount,
    page,
    pageSize,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingTeachers,
    isError: isLoadError,
    retryLoad: retryLoadTeachers,
    handleFilter,
    handlePaginationModelChange,
    handleLoadMore,
    refreshTeachers,
  } = useTeacherCollection();

  // ** Hooks
  const { user } = useAuth();
  const { isAdmin } = useRole();

  const { resetPasswordByAdmin } = useUserStore(
    (state) => ({
      resetPasswordByAdmin: state.resetPasswordByAdmin,
    }),
    shallow,
  );

  const { addTeacher, removeTeacher, resetAllLoginDays, update, updateClassroom } = useTeacherStore(
    (state) => ({
      addTeacher: state.addTeacher,
      removeTeacher: state.removeTeacher,
      resetAllLoginDays: state.resetAllLoginDays,
      update: state.update,
      updateClassroom: state.updateClassroom,
    }),
    shallow,
  );

  const { data: classroomData } = useCachedClassrooms();

  // ** Memoized Values
  const classrooms = useMemo(
    () => (classroomData ?? []).map(({ id, classroomId, name }) => ({ id, classroomId, name })),
    [classroomData],
  );
  const defaultValue = useMemo(() => getClassroomDefaultValues(currentData, classrooms), [currentData, classrooms]);

  // ** Handlers
  const toggleAddUserDrawer = useCallback(() => {
    setAddUserOpen((prev) => !prev);
  }, []);

  const toggleAddClassroomDrawer = useCallback(() => {
    setAddClassroomOpen((prev) => !prev);
    setIsSubmittingClassroom(false);
  }, []);

  const onSubmittedClassroom = useCallback(
    async (event: React.FormEvent, data: Classroom[]) => {
      event.preventDefault();

      if (!currentData) {
        toast.error('ไม่พบข้อมูลครู');
        return;
      }

      const classrooms = data.map((item: Classroom) => item.id || item.classroomId).filter(Boolean) as string[];
      const info: UpdateClassroomInfo = {
        id: currentData.id,
        classrooms,
        teacherInfo: currentData.teacherId || currentData.id,
      };

      setIsSubmittingClassroom(true);

      const toastId = toast.info('กำลังบันทึก...', {
        autoClose: false,
        hideProgressBar: true,
      });

      try {
        await updateClassroom(info);
        toast.dismiss(toastId);
        toast.success('บันทึกสำเร็จ');
        refreshTeachers();
        toggleAddClassroomDrawer();
      } catch (error) {
        toast.dismiss(toastId);
        toast.error('เกิดข้อผิดพลาด');
        console.error('Error updating classroom:', error);
      } finally {
        setIsSubmittingClassroom(false);
      }
    },
    [currentData, updateClassroom, toggleAddClassroomDrawer, refreshTeachers],
  );

  const handleEdit = useCallback((data: Teacher) => {
    setCurrentTeacher(data);
    setOpenDialogEdit(true);
  }, []);

  const handleDelete = useCallback((data: Teacher) => {
    setCurrentTeacher(data);
    setOpenDialogDelete(true);
  }, []);

  const handleChangePassword = useCallback((data: Teacher) => {
    setCurrentTeacher(data);
    setOpenChangePassword(true);
  }, []);

  const handleOpenResetLoginDays = useCallback(() => {
    setOpenResetLoginDays(true);
  }, []);

  const onHandleEditClose = useCallback(() => {
    setOpenDialogEdit(false);
  }, []);

  const onHandleChangePasswordClose = useCallback(() => {
    setOpenChangePassword(false);
  }, []);

  const handleDeleteClose = useCallback(() => {
    setOpenDialogDelete(false);
  }, []);

  const handleResetLoginDaysClose = useCallback(() => {
    if (!isResettingLoginDays) {
      setOpenResetLoginDays(false);
    }
  }, [isResettingLoginDays]);

  const handleEditTeacher = useCallback(
    async (data: Teacher) => {
      const accountId = currentTeacher?.user?.account?.id;
      if (!user?.id || !accountId) {
        toast.error('ข้อมูลไม่ครบถ้วน');
        return;
      }

      setOpenDialogEdit(false);
      const body: UpdateTeacherBody = {
        user: {
          id: user.id,
        },
        teacher: {
          ...data,
        },
        account: {
          id: accountId,
        },
      };

      const toastId = toast.info('กำลังบันทึกข้อมูล...', {
        autoClose: false,
        hideProgressBar: true,
      });
      try {
        const res = await update(body);
        if (res?.name !== 'AxiosError') {
          toast.dismiss(toastId);
          toast.success('บันทึกข้อมูลสำเร็จ');
          refreshTeachers();
        } else {
          const { data: errorData } = res?.response || {};
          const message = generateErrorMessages[errorData?.message] || errorData?.message;
          toast.dismiss(toastId);
          toast.error(message || 'เกิดข้อผิดพลาด');
        }
      } catch {
        toast.dismiss(toastId);
        toast.error('เกิดข้อผิดพลาด');
      }
    },
    [user, currentTeacher, update, refreshTeachers],
  );

  const handleChangePasswordTeacher = useCallback(
    async (data: Teacher & { password: string }) => {
      if (!user?.id) {
        toast.error('ไม่พบข้อมูลผู้ใช้');
        return;
      }

      setOpenChangePassword(false);
      const body: ResetPasswordByAdminRequest = {
        teacher: {
          id: data.id,
        },
        newPassword: data.password,
      };

      const toastId = toast.info('กำลังเปลี่ยนรหัสผ่าน...', {
        autoClose: false,
        hideProgressBar: true,
      });
      try {
        const res = await resetPasswordByAdmin(body);
        if (res?.name !== 'AxiosError') {
          toast.dismiss(toastId);
          toast.success('เปลี่ยนรหัสผ่านสำเร็จ');
          refreshTeachers();
        } else {
          const { data: errorData } = res?.response || {};
          const message = generateErrorMessages[errorData?.message] || errorData?.message;
          toast.dismiss(toastId);
          toast.error(message || 'เกิดข้อผิดพลาด');
        }
      } catch {
        toast.dismiss(toastId);
        toast.error('เกิดข้อผิดพลาด');
      }
    },
    [user, resetPasswordByAdmin, refreshTeachers],
  );

  const onHandleAddTeacher = useCallback(
    async (info: AddTeacherInfo) => {
      if (!user?.id) {
        toast.error('ไม่พบข้อมูลผู้ใช้');
        return;
      }

      setAddUserOpen(false);

      const { fullName, ...rest } = info;
      const nameParts = fullName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      const body: UpdateTeacherBody = {
        user: {
          id: user.id,
        },
        teacher: {
          ...rest,
          password: info.password, // Send plain password - backend will hash it
          firstName,
          lastName,
          role: 'Teacher',
          status: 'Active',
        } as Partial<Teacher> as Teacher,
        account: {},
      };

      const toastId = toast.info('กำลังเพิ่มข้อมูลของครู/อาจารย์...', {
        autoClose: false,
        hideProgressBar: true,
      });
      try {
        const res = await addTeacher(body);
        if (res?.name !== 'AxiosError') {
          toast.dismiss(toastId);
          toast.success('เพิ่มข้อมูลสำเร็จ');
          refreshTeachers();
        } else {
          const { data: errorData } = res?.response || {};
          const message = generateErrorMessages[errorData?.message] || errorData?.message;
          toast.dismiss(toastId);
          toast.error(message || 'เกิดข้อผิดพลาด');
        }
      } catch {
        toast.dismiss(toastId);
        toast.error('เกิดข้อผิดพลาด');
      }
    },
    [user, addTeacher, refreshTeachers],
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!currentTeacher?.id) {
      toast.error('ไม่พบข้อมูลครู');
      return;
    }

    setOpenDialogDelete(false);

    const toastId = toast.info('กำลังลบข้อมูลของครู/อาจารย์...', {
      autoClose: false,
      hideProgressBar: true,
    });
    try {
      const res = await removeTeacher(currentTeacher.id);
      if (res?.name !== 'AxiosError') {
        toast.dismiss(toastId);
        toast.success('ลบข้อมูลสำเร็จ');
        refreshTeachers();
      } else {
        const { data: errorData } = res?.response || {};
        const message = generateErrorMessages[errorData?.message] || errorData?.message;
        toast.dismiss(toastId);
        toast.error(message || 'เกิดข้อผิดพลาด');
      }
    } catch {
      toast.dismiss(toastId);
      toast.error('เกิดข้อผิดพลาด');
    }
  }, [currentTeacher, removeTeacher, refreshTeachers]);

  const handleResetLoginDaysConfirm = useCallback(async () => {
    if (allTeacherCount === 0) {
      toast.error('ไม่พบข้อมูลครู');
      return;
    }

    setIsResettingLoginDays(true);

    const toastId = toast.info('กำลังรีเซ็ตวันเข้าใช้งานของครูทั้งหมด...', {
      autoClose: false,
      hideProgressBar: true,
    });

    try {
      const res = await resetAllLoginDays();

      if (res?.name !== 'AxiosError') {
        toast.dismiss(toastId);
        toast.success('รีเซ็ตวันเข้าใช้งานของครูทั้งหมดสำเร็จ');
        setOpenResetLoginDays(false);
        refreshTeachers();
      } else {
        const { data: errorData } = res?.response || {};
        const message = generateErrorMessages[errorData?.message] || errorData?.message;
        toast.dismiss(toastId);
        toast.error(message || 'เกิดข้อผิดพลาด');
      }
    } catch {
      toast.dismiss(toastId);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setIsResettingLoginDays(false);
    }
  }, [allTeacherCount, resetAllLoginDays, refreshTeachers]);

  const handleAddClassroom = useCallback((teacher: Teacher) => {
    setAddClassroomOpen(true);
    setCurrentData(teacher);
  }, []);

  return {
    // State
    searchValue,
    page,
    pageSize,
    addUserOpen,
    addClassroomOpen,
    currentData,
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
    handleFilter,
    handlePaginationModelChange,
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
  };
};
