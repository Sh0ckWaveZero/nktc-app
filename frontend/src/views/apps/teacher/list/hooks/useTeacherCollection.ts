import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useDebouncedValue } from '@/@core/hooks/useDebouncedValue';
import { useResponsive } from '@/@core/hooks/useResponsive';
import { useTeacherFeed, useTeacherPage, useTeacherStats } from '@/hooks/queries/useTeachers';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { DEFAULT_PAGE_SIZE, ITEMS_PER_PAGE, SEARCH_DEBOUNCE_MS } from '../constants';
import type { Teacher } from '../utils/teacherUtils';

const EMPTY_TEACHERS: Teacher[] = [];
const FIRST_PAGE = 0;

interface TeacherCollectionOptions {
  /** จำนวนแถวต่อหน้าของตารางบน desktop */
  pageSize?: number;
  /** จำนวนรายการที่โหลดเพิ่มแต่ละครั้งบนมือถือ */
  mobilePageSize?: number;
  /** เวลาที่รอหลังผู้ใช้หยุดพิมพ์ก่อนส่งคำค้นหา */
  searchDebounceMs?: number;
}

interface PaginationModel {
  page: number;
  pageSize: number;
}

/**
 * รายชื่อครูสำหรับหน้ารายชื่อ โดยให้ server ทั้งค้นหาและแบ่งหน้า
 * ตารางบน desktop ขอเฉพาะหน้าที่เปิดอยู่ ส่วนรายการบนมือถือโหลดทีละหน้าเมื่อเลื่อนถึงท้าย
 */
export const useTeacherCollection = (options: TeacherCollectionOptions = {}) => {
  const { isMobile, mounted } = useResponsive();
  const queryClient = useQueryClient();
  const [searchValue, setSearchValue] = useState('');
  const [page, setPage] = useState(FIRST_PAGE);
  const [pageSize, setPageSize] = useState(options.pageSize ?? DEFAULT_PAGE_SIZE);
  const mobilePageSize = options.mobilePageSize ?? ITEMS_PER_PAGE;
  const appliedSearch = useDebouncedValue(searchValue.trim(), options.searchDebounceMs ?? SEARCH_DEBOUNCE_MS);
  const pageQuery = useTeacherPage<Teacher>(
    { q: appliedSearch, skip: page * pageSize, take: pageSize },
    { enabled: mounted && !isMobile },
  );
  const feed = useTeacherFeed<Teacher>({ q: appliedSearch, take: mobilePageSize }, { enabled: mounted && isMobile });
  const allStats = useTeacherStats();
  const searchStats = useTeacherStats(appliedSearch);
  const { hasNextPage, isFetchingNextPage: feedIsFetchingNextPage, fetchNextPage, refetch: refetchFeed } = feed;
  const { refetch: refetchPage } = pageQuery;
  const teachers = useMemo(
    () =>
      isMobile
        ? (feed.data?.pages.flatMap((item) => item.rows) ?? EMPTY_TEACHERS)
        : (pageQuery.data?.rows ?? EMPTY_TEACHERS),
    [feed.data, isMobile, pageQuery.data],
  );
  const totalCount = isMobile ? (feed.data?.pages[0]?.total ?? 0) : (pageQuery.data?.total ?? 0);
  const currentPage = Math.min(page, Math.max(FIRST_PAGE, Math.ceil(totalCount / pageSize) - 1));
  const isPending = isMobile ? feed.isPending : pageQuery.isPending;
  const isPlaceholderData = !isMobile && pageQuery.isPlaceholderData;
  const isFetchingNextPage = isMobile && feedIsFetchingNextPage;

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

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !feedIsFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, feedIsFetchingNextPage, hasNextPage]);

  const refreshTeachers = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.teachers.all });
  }, [queryClient]);

  const retryLoad = useCallback(() => {
    void (isMobile ? refetchFeed() : refetchPage());
  }, [isMobile, refetchFeed, refetchPage]);

  return {
    searchValue,
    teachers,
    totalCount,
    allTeacherCount: allStats.data?.total,
    activeTeacherCount: searchStats.data?.active,
    classroomAssignedCount: searchStats.data?.withClassrooms,
    page: currentPage,
    pageSize,
    hasNextPage: isMobile && hasNextPage,
    isFetchingNextPage,
    isLoading: isPending || isPlaceholderData,
    isError: isMobile ? feed.isError : pageQuery.isError,
    retryLoad,
    handleFilter,
    handlePaginationModelChange,
    handleLoadMore,
    refreshTeachers,
  };
};
