import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useDebouncedValue } from '@/@core/hooks/useDebouncedValue';
import { useTeacherPage, useTeacherStats } from '@/hooks/queries/useTeachers';
import { readNonNegativeIntParam, readUrlSearchParams, useSyncUrlParams } from '@/hooks/use-url-filter-sync';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { DEFAULT_PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '../constants';
import type { Teacher } from '../utils/teacherUtils';

const EMPTY_TEACHERS: Teacher[] = [];
const FIRST_PAGE = 0;

interface TeacherCollectionOptions {
  /** จำนวนแถวต่อหน้า */
  pageSize?: number;
  /** เวลาที่รอหลังผู้ใช้หยุดพิมพ์ก่อนส่งคำค้นหา */
  searchDebounceMs?: number;
}

interface PaginationModel {
  page: number;
  pageSize: number;
}

/** รายชื่อครูสำหรับหน้ารายชื่อ โดยให้ server ทั้งค้นหาและแบ่งหน้า */
export const useTeacherCollection = (options: TeacherCollectionOptions = {}) => {
  const defaultPageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;
  const queryClient = useQueryClient();
  const [searchValue, setSearchValue] = useState(() => readUrlSearchParams().get('q') ?? '');
  const [page, setPage] = useState(() => readNonNegativeIntParam('page', FIRST_PAGE));
  const [pageSize, setPageSize] = useState(() => readNonNegativeIntParam('pageSize', defaultPageSize) || defaultPageSize);
  const appliedSearch = useDebouncedValue(searchValue.trim(), options.searchDebounceMs ?? SEARCH_DEBOUNCE_MS);
  const pageQuery = useTeacherPage<Teacher>({ q: appliedSearch, skip: page * pageSize, take: pageSize });
  const allStats = useTeacherStats();
  const searchStats = useTeacherStats(appliedSearch);
  const { refetch: refetchPage } = pageQuery;
  const teachers = pageQuery.data?.rows ?? EMPTY_TEACHERS;
  const totalCount = pageQuery.data?.total ?? 0;
  const currentPage = Math.min(page, Math.max(FIRST_PAGE, Math.ceil(totalCount / pageSize) - 1));

  useSyncUrlParams({
    q: searchValue.trim() || null,
    page: currentPage > FIRST_PAGE ? currentPage : null,
    pageSize: pageSize !== defaultPageSize ? pageSize : null,
  });

  useEffect(() => {
    // หน้าปัจจุบันหมดแถวได้เมื่อข้อมูลลดลง เช่น หลังลบครู จึงกลับไปหน้าสุดท้ายที่ยังมีข้อมูล
    if (totalCount > 0 && page * pageSize >= totalCount) {
      setPage(Math.max(FIRST_PAGE, Math.ceil(totalCount / pageSize) - 1));
    }
  }, [page, pageSize, totalCount]);

  const handleFilter = useCallback((value: string) => {
    setSearchValue(value);
    setPage(FIRST_PAGE);
  }, []);

  const handlePaginationModelChange = useCallback((model: PaginationModel) => {
    setPage(model.page);
    setPageSize(model.pageSize);
  }, []);

  const refreshTeachers = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.teachers.all });
  }, [queryClient]);

  const retryLoad = useCallback(() => {
    void refetchPage();
  }, [refetchPage]);

  return {
    searchValue,
    teachers,
    totalCount,
    allTeacherCount: allStats.data?.total,
    activeTeacherCount: searchStats.data?.active,
    classroomAssignedCount: searchStats.data?.withClassrooms,
    isLoadingStats: searchStats.isLoading,
    page: currentPage,
    pageSize,
    isLoading: pageQuery.isPending || pageQuery.isPlaceholderData,
    isError: pageQuery.isError,
    retryLoad,
    handleFilter,
    handlePaginationModelChange,
    refreshTeachers,
  };
};
