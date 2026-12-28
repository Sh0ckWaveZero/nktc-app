import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { useStudentsSearch } from '@/hooks/queries/useStudents';
import { queryKeys } from '@/libs/react-query/queryKeys';
import type { IndividualRecordStudent } from '@/views/apps/record-goodness/types';

const EMPTY_STUDENTS: IndividualRecordStudent[] = [];

export const useIndividualRecordSearch = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(0);
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [searchParams, setSearchParams] = useState<{ fullName?: string; studentId?: string } | null>(null);

  const {
    data: allStudents = EMPTY_STUDENTS,
    isLoading,
    error,
  } = useStudentsSearch(searchParams || undefined, {
    enabled: !!searchParams && !!(searchParams.fullName || searchParams.studentId),
  });

  const isAdmin = user?.role?.toLowerCase() === 'admin';
  const teacherOnClassroom = user?.teacherOnClassroom;

  // Admins see every student; teachers only see students from their own classrooms
  const students = useMemo<IndividualRecordStudent[]>(() => {
    if (isAdmin) return allStudents;
    if (!Array.isArray(teacherOnClassroom)) return EMPTY_STUDENTS;

    const classroomIds = new Set<unknown>(teacherOnClassroom);
    return allStudents.filter((student: IndividualRecordStudent) => {
      const classroomId = student?.classroomId ?? student?.student?.classroomId;
      return Boolean(classroomId) && classroomIds.has(classroomId);
    });
  }, [allStudents, isAdmin, teacherOnClassroom]);

  useEffect(() => {
    if (error) {
      toast.error('เกิดข้อผิดพลาดในการค้นหานักเรียน');
    }
  }, [error]);

  const handleSearch = () => {
    if (!fullName && !studentId) {
      toast.error('กรุณากรอกชื่อหรือรหัสนักเรียน');
      return;
    }

    if (!isAdmin && (!teacherOnClassroom || teacherOnClassroom.length === 0)) {
      toast.error('คุณยังไม่มีห้องเรียนที่รับผิดชอบ กรุณาติดต่อผู้ดูแลระบบ');
      return;
    }

    setSearchParams({ fullName: fullName || undefined, studentId: studentId || undefined });
    setCurrentPage(0);
    // Searching the same values again must refetch, e.g. after a record was saved
    if (searchParams) {
      queryClient.invalidateQueries({ queryKey: queryKeys.students.search(searchParams) });
    }
  };

  const handleClear = () => {
    setFullName('');
    setStudentId('');
    setSearchParams(null);
    setCurrentPage(0);
  };

  const handlePaginationChange = (model: { page: number; pageSize: number }) => {
    setPageSize(model.pageSize);
    setCurrentPage(model.page);
  };

  return {
    user,
    students,
    isLoading,
    fullName,
    setFullName,
    studentId,
    setStudentId,
    currentPage,
    pageSize,
    handlePaginationChange,
    handleSearch,
    handleClear,
  };
};
