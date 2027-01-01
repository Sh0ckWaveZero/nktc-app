import { useEffect, useMemo, useState, type SyntheticEvent } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { shallow } from 'zustand/shallow';

import { useAuth } from '@/hooks/useAuth';
import { useCurrentUser } from '@/hooks/queries/useAuth';
import useImageCompression from '@/hooks/useImageCompression';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { useClassroomStore, useDepartmentStore } from '@/store/index';
import { useTeacherStore } from '@/store/apps/teacher';
import { generateErrorMessages } from '@/utils/event';

import { DEFAULT_AVATAR } from '../constants';

const profileSchema = z.object({
  title: z.string().min(1, 'กรุณาเลือกคำนำหน้าชื่อ'),
  firstName: z.string().min(1, 'กรุณากรอกชื่อ'),
  lastName: z.string().min(1, 'กรุณากรอกนามสกุล'),
  jobTitle: z.string(),
  academicStanding: z.string(),
  department: z.string().min(1, 'กรุณาเลือกแผนกวิชา'),
  teacherOnClassroom: z.array(z.unknown()),
  avatar: z.string(),
  birthDate: z.date().nullable(),
  idCard: z.string(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export interface DepartmentOption {
  id: string;
  name: string;
}

export interface ClassroomOption {
  id: string;
  name: string;
  department?: { name?: string } | null;
}

/** ครูที่ปรึกษาอาจถูกส่งมาเป็น id ล้วนหรือเป็น object ของห้องเรียน */
const toClassroomIds = (classrooms: unknown): Set<string> =>
  new Set(
    Array.isArray(classrooms)
      ? classrooms.map((item: string | { id: string }) => (typeof item === 'string' ? item : item?.id))
      : [],
  );

interface UseProfileFormOptions {
  /** ทำงานหลังบันทึกสำเร็จ ก่อนแจ้งผลให้ผู้ใช้ */
  onSaved?: () => Promise<unknown>;
}

export const useProfileForm = ({ onSaved }: UseProfileFormOptions = {}) => {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const { refetch: refetchCurrentUser } = useCurrentUser();

  const fetchClassroom = useClassroomStore((state) => state.fetchClassroom, shallow);
  const fetchDepartment = useDepartmentStore((state) => state.fetchDepartment, shallow);
  const updateProfile = useTeacherStore((state) => state.updateProfile, shallow);

  // ค่าเริ่มต้นยึดตามผู้ใช้ตอนเปิดหน้า ข้อมูลผู้ใช้ที่รีเฟรชทีหลังต้องไม่ล้างค่าที่กำลังแก้อยู่
  const [initialUser] = useState(() => auth?.user);
  const [imgSrc, setImgSrc] = useState<string>(initialUser?.account?.avatar || DEFAULT_AVATAR);
  const [classrooms, setClassrooms] = useState<ClassroomOption[]>([]);
  const [selectedClassrooms, setSelectedClassrooms] = useState<ClassroomOption[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [isLoadingClassrooms, setIsLoadingClassrooms] = useState(true);

  const { handleInputImageChange, isCompressing } = useImageCompression(setImgSrc);

  const {
    reset,
    resetField,
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ProfileFormData>({
    defaultValues: {
      title: initialUser?.account?.title ?? '',
      firstName: initialUser?.account?.firstName ?? '',
      lastName: initialUser?.account?.lastName ?? '',
      jobTitle: initialUser?.teacher?.jobTitle ?? '',
      academicStanding: initialUser?.teacher?.academicStanding ?? '',
      department: '',
      teacherOnClassroom: initialUser?.teacherOnClassroom ?? [],
      avatar: initialUser?.account?.avatar ?? '',
      birthDate: initialUser?.account?.birthDate ? new Date(initialUser.account.birthDate) : null,
      idCard: initialUser?.account?.idCard ?? '',
    },
    mode: 'onChange',
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    let ignore = false;

    const loadDepartments = async () => {
      const result: unknown = await fetchDepartment();
      if (ignore) return;

      const loaded: DepartmentOption[] = Array.isArray(result) ? result : [];
      setDepartments(loaded);
      const currentId = initialUser?.teacher?.department?.id;
      if (currentId && loaded.some((department) => department.id === currentId)) {
        resetField('department', { defaultValue: currentId });
      }
    };

    void loadDepartments();

    return () => {
      ignore = true;
    };
  }, [fetchDepartment, initialUser, resetField]);

  useEffect(() => {
    let ignore = false;

    const loadClassrooms = async () => {
      const result: unknown = await fetchClassroom();
      if (ignore) return;

      const loaded: ClassroomOption[] = Array.isArray(result) ? result : [];
      const advisedIds = toClassroomIds(initialUser?.teacherOnClassroom);
      setClassrooms(loaded);
      setSelectedClassrooms(loaded.filter((classroom) => advisedIds.has(classroom.id)));
      setIsLoadingClassrooms(false);
    };

    void loadClassrooms();

    return () => {
      ignore = true;
    };
  }, [fetchClassroom, initialUser]);

  const classroomOptions = useMemo(
    () => classrooms.toSorted((a, b) => (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th')),
    [classrooms],
  );

  const handleClassroomChange = (event: SyntheticEvent, value: ClassroomOption[]) => {
    event.preventDefault();
    setSelectedClassrooms(value);
  };

  const onSubmit = async (data: ProfileFormData) => {
    const user = auth?.user;
    if (!user?.id) {
      toast.error('กรุณาเข้าสู่ระบบก่อนทำการบันทึกโปรไฟล์');
      return;
    }

    const profile = {
      id: user.teacher?.id,
      user: { id: user.id },
      teacher: {
        id: user.teacher?.id,
        jobTitle: data.jobTitle,
        academicStanding: data.academicStanding,
        departmentId: data.department,
      },
      account: {
        id: user.account?.id,
        title: data.title,
        firstName: data.firstName,
        lastName: data.lastName,
        birthDate: data.birthDate ? data.birthDate.toISOString() : null,
        idCard: data.idCard,
        avatar: imgSrc === DEFAULT_AVATAR ? null : imgSrc,
      },
      classrooms: selectedClassrooms.map((classroom) => classroom.id),
    };

    const toastId = toast.loading('กำลังบันทึกข้อมูล...');
    const result = await updateProfile(profile);

    if (result?.name === 'AxiosError') {
      const message = result.response?.data?.message;
      toast.update(toastId, {
        render: generateErrorMessages[message] || message || 'เกิดข้อผิดพลาด',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
      return;
    }

    const { data: updatedUser } = await refetchCurrentUser();
    const currentUser = updatedUser?.data ?? updatedUser;
    if (currentUser) {
      auth?.setUser(currentUser);
      window.localStorage.setItem('userData', JSON.stringify(currentUser));
      queryClient.setQueryData(queryKeys.users.current(), currentUser);
    }

    await onSaved?.();
    toast.update(toastId, { render: 'บันทึกข้อมูลสำเร็จ', type: 'success', isLoading: false, autoClose: 3000 });
  };

  return {
    control,
    errors,
    isValid,
    isSubmitting,
    submitForm: handleSubmit(onSubmit),
    resetForm: () => reset(),
    imgSrc,
    isCompressing,
    handleInputImageChange,
    resetPhoto: () => setImgSrc(DEFAULT_AVATAR),
    departments,
    classroomOptions,
    selectedClassrooms,
    isLoadingClassrooms,
    handleClassroomChange,
  };
};
