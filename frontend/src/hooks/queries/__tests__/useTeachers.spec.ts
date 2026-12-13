import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import httpClient from '@/@core/utils/http';
import {
  TEACHER_BULK_PAGE_SIZE,
  fetchAllTeachers,
  useTeacherFeed,
  useTeacherPage,
  useTeacherStats,
  useTeachers,
} from '../useTeachers';

vi.mock('@/@core/utils/http');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = (props: any) => {
  const { children } = props;
  return (QueryClientProvider as any)({ client: queryClient, children });
};

interface TestRow {
  id: string;
}

const buildRows = (from: number, count: number): TestRow[] =>
  Array.from({ length: count }, (_, index) => ({ id: `t-${from + index}` }));

// รูปแบบที่ endpoint รายชื่อตอบวันนี้
const pageResponse = (rows: TestRow[], total: number) => ({ data: { data: rows, total } });

const renderQueryHook = async <TResult extends { isSuccess: boolean }>(useHook: () => TResult) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { result } = renderHook(useHook, {
    wrapper: ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client }, children),
  });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  return result;
};

describe('useTeachers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  describe('useTeachers', () => {
    it('should fetch teachers list', async () => {
      const mockData = [{ id: '1', firstName: 'John', lastName: 'Doe' }];
      vi.mocked(httpClient.get).mockResolvedValue({ data: mockData });

      const { result } = renderHook(() => useTeachers(), { wrapper });

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockData);
    });

    it('should handle errors', async () => {
      const mockError = new Error('Network error');
      vi.mocked(httpClient.get).mockRejectedValue(mockError);

      const { result } = renderHook(() => useTeachers(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toBeDefined();
    });
  });

  describe('useTeacherPage', () => {
    it('should request only the page that is shown and report how many rows match', async () => {
      vi.mocked(httpClient.get).mockResolvedValue(pageResponse(buildRows(10, 2), 134));

      const result = await renderQueryHook(() => useTeacherPage<TestRow>({ skip: 10, take: 2 }));

      expect(httpClient.get).toHaveBeenCalledTimes(1);
      expect(httpClient.get).toHaveBeenCalledWith(expect.any(String), { params: { skip: 10, take: 2 } });
      expect(result.current.data).toEqual({ rows: [{ id: 't-10' }, { id: 't-11' }], total: 134 });
    });

    it('should send the search term with the page', async () => {
      vi.mocked(httpClient.get).mockResolvedValue(pageResponse(buildRows(0, 1), 1));

      await renderQueryHook(() => useTeacherPage<TestRow>({ q: 'som', skip: 0, take: 10 }));

      expect(httpClient.get).toHaveBeenCalledWith(expect.any(String), { params: { q: 'som', skip: 0, take: 10 } });
    });

    it('should count only the rows it received when the response has no total', async () => {
      vi.mocked(httpClient.get).mockResolvedValue({ data: buildRows(0, 2) });

      const result = await renderQueryHook(() => useTeacherPage<TestRow>({ skip: 0, take: 10 }));

      expect(result.current.data?.total).toBe(2);
    });
  });

  describe('useTeacherFeed', () => {
    it('should load the next page after the rows it already has and stop at the total', async () => {
      vi.mocked(httpClient.get)
        .mockResolvedValueOnce(pageResponse(buildRows(0, 10), 12))
        .mockResolvedValueOnce(pageResponse(buildRows(10, 2), 12));

      const result = await renderQueryHook(() => useTeacherFeed<TestRow>({ take: 10 }));
      expect(result.current.hasNextPage).toBe(true);

      await act(async () => {
        await result.current.fetchNextPage();
      });

      await waitFor(() => expect(result.current.data?.pages.flatMap((page) => page.rows)).toHaveLength(12));
      expect(httpClient.get).toHaveBeenNthCalledWith(2, expect.any(String), { params: { skip: 10, take: 10 } });
      expect(result.current.hasNextPage).toBe(false);
    });

    it('should not ask for the same page again when it comes back empty', async () => {
      vi.mocked(httpClient.get).mockResolvedValueOnce(pageResponse([], 12));

      const result = await renderQueryHook(() => useTeacherFeed<TestRow>({ take: 10 }));

      expect(result.current.hasNextPage).toBe(false);
    });
  });

  describe('fetchAllTeachers', () => {
    it('should return the rows of every page that matches the search', async () => {
      vi.mocked(httpClient.get)
        .mockResolvedValueOnce(pageResponse(buildRows(0, TEACHER_BULK_PAGE_SIZE), TEACHER_BULK_PAGE_SIZE + 250))
        .mockResolvedValueOnce(pageResponse(buildRows(TEACHER_BULK_PAGE_SIZE, 250), TEACHER_BULK_PAGE_SIZE + 250));

      const teachers = await fetchAllTeachers<TestRow>('som');

      expect(teachers).toHaveLength(TEACHER_BULK_PAGE_SIZE + 250);
      expect(teachers[TEACHER_BULK_PAGE_SIZE]).toEqual({ id: `t-${TEACHER_BULK_PAGE_SIZE}` });
      expect(httpClient.get).toHaveBeenNthCalledWith(1, expect.any(String), {
        params: { q: 'som', skip: 0, take: TEACHER_BULK_PAGE_SIZE },
      });
      expect(httpClient.get).toHaveBeenNthCalledWith(2, expect.any(String), {
        params: { q: 'som', skip: TEACHER_BULK_PAGE_SIZE, take: TEACHER_BULK_PAGE_SIZE },
      });
    });

    it('should stop on the empty page that follows an exact multiple of the page size', async () => {
      vi.mocked(httpClient.get)
        .mockResolvedValueOnce(pageResponse(buildRows(0, TEACHER_BULK_PAGE_SIZE), TEACHER_BULK_PAGE_SIZE))
        .mockResolvedValueOnce(pageResponse([], TEACHER_BULK_PAGE_SIZE));

      await expect(fetchAllTeachers<TestRow>()).resolves.toHaveLength(TEACHER_BULK_PAGE_SIZE);
      expect(httpClient.get).toHaveBeenCalledTimes(2);
    });

    it('should read the success envelope and a bare array as well', async () => {
      vi.mocked(httpClient.get).mockResolvedValueOnce({ data: { success: true, data: buildRows(0, 2), total: 2 } });
      await expect(fetchAllTeachers<TestRow>()).resolves.toHaveLength(2);

      vi.mocked(httpClient.get).mockResolvedValueOnce({ data: buildRows(1, 2) });
      await expect(fetchAllTeachers<TestRow>()).resolves.toEqual([{ id: 't-1' }, { id: 't-2' }]);
    });
  });

  describe('useTeacherStats', () => {
    it('should count every teacher when no search term is given', async () => {
      const stats = { total: 134, active: 7, withClassrooms: 80 };
      vi.mocked(httpClient.get).mockResolvedValue({ data: stats });

      const result = await renderQueryHook(() => useTeacherStats());

      expect(httpClient.get).toHaveBeenCalledWith(expect.stringMatching(/\/teachers\/stats$/), { params: undefined });
      expect(result.current.data).toEqual(stats);
    });

    it('should count only the teachers that match the search term', async () => {
      vi.mocked(httpClient.get).mockResolvedValue({ data: { total: 2, active: 1, withClassrooms: 1 } });

      await renderQueryHook(() => useTeacherStats('som'));

      expect(httpClient.get).toHaveBeenCalledWith(expect.stringMatching(/\/teachers\/stats$/), {
        params: { q: 'som' },
      });
    });
  });
});
