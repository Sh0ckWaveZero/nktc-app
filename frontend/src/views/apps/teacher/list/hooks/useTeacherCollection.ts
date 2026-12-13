import { useCallback, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useResponsive } from '@/@core/hooks/useResponsive';
import { useTeachers } from '@/hooks/queries/useTeachers';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { ITEMS_PER_PAGE, TEACHER_LIST_MAX_ROWS } from '../constants';
import { extractTeacherArray, filterTeachers, type TeacherArray } from '../utils/teacherUtils';

const EMPTY_TEACHERS: TeacherArray = [];

/**
 * รายชื่อครูสำหรับหน้ารายชื่อ: โหลดครั้งเดียวสูงสุด TEACHER_LIST_MAX_ROWS แถวผ่าน React Query แล้วค้นหาในเครื่อง
 * การค้นหาจึงครอบคลุมเฉพาะแถวที่โหลดมาแล้ว
 */
export const useTeacherCollection = () => {
  const { isMobile } = useResponsive();
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useTeachers({ take: TEACHER_LIST_MAX_ROWS });
  const [searchValue, setSearchValue] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const allTeachers = useMemo(() => extractTeacherArray(data), [data]);
  const teachers = useMemo(() => filterTeachers(allTeachers, searchValue), [allTeachers, searchValue]);
  const displayedTeachers = useMemo(
    () => (isMobile ? teachers.slice(0, currentPage * ITEMS_PER_PAGE) : EMPTY_TEACHERS),
    [isMobile, teachers, currentPage],
  );

  const handleFilter = useCallback((value: string) => {
    setSearchValue(value);
    setCurrentPage(1);
  }, []);

  const handleLoadMore = useCallback(() => {
    setCurrentPage((page) => page + 1);
  }, []);

  const refreshTeachers = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.teachers.lists() });
  }, [queryClient]);

  const retryLoad = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    searchValue,
    teachers,
    displayedTeachers,
    isPending,
    isError,
    retryLoad,
    handleFilter,
    handleLoadMore,
    refreshTeachers,
  };
};
