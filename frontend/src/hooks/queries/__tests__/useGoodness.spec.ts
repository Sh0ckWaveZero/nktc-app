import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  useGoodnessRecords,
  useStudentGoodnessRecords,
  useGoodnessSummary,
  useCreateGoodnessRecord,
  useDeleteGoodnessRecord,
} from '../useGoodness';
import httpClient from '@/@core/utils/http';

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

describe('useGoodness', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  describe('useGoodnessRecords', () => {
    it('should fetch goodness records', async () => {
      const mockData = [{ id: '1', studentId: 'S1', goodDate: new Date() }];
      vi.mocked(httpClient.post).mockResolvedValue({ data: mockData });

      const { result } = renderHook(() => useGoodnessRecords(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockData);
    });
  });

  describe('useStudentGoodnessRecords', () => {
    it('should fetch goodness records for student', async () => {
      const mockData = [{ id: '1', studentId: 'S1', goodDate: new Date() }];
      vi.mocked(httpClient.get).mockResolvedValue({ data: mockData });

      const { result } = renderHook(() => useStudentGoodnessRecords('S1'), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockData);
    });

    it('should not fetch when studentId is empty', () => {
      const { result } = renderHook(() => useStudentGoodnessRecords(''), { wrapper });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('useGoodnessSummary', () => {
    const summaryUrl = expect.stringMatching(/\/goodness-individual\/summary$/);

    it('should fetch the requested goodness summary page with skip/take', async () => {
      const mockData = { total: 1, rows: [] };
      vi.mocked(httpClient.post).mockResolvedValue({ data: mockData });

      const { result } = renderHook(() => useGoodnessSummary({ skip: 10, take: 10 }), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(httpClient.post).toHaveBeenLastCalledWith(summaryUrl, { skip: 10, take: 10 });
      expect(result.current.data).toEqual(mockData);
    });

    it('should show a previously loaded page at once and still fetch it again', async () => {
      const stalePage = { total: 20, rows: [{ studentKey: 's1' }] };
      const pageTwo = { total: 20, rows: [{ studentKey: 's11' }] };
      const freshPage = { total: 21, rows: [{ studentKey: 's1' }, { studentKey: 's2' }] };
      let resolveRefetch: (response: { data: typeof freshPage }) => void = () => {};
      vi.mocked(httpClient.post)
        .mockResolvedValueOnce({ data: stalePage })
        .mockResolvedValueOnce({ data: pageTwo })
        .mockImplementationOnce(
          () =>
            new Promise((resolve) => {
              resolveRefetch = resolve;
            }),
        );

      const { result, rerender } = renderHook(({ skip }: { skip: number }) => useGoodnessSummary({ skip, take: 10 }), {
        wrapper,
        initialProps: { skip: 0 },
      });
      await waitFor(() => {
        expect(result.current.data).toEqual(stalePage);
      });

      rerender({ skip: 10 });
      await waitFor(() => {
        expect(result.current.data).toEqual(pageTwo);
      });

      // กลับมาหน้าเดิม: แถวเดิมขึ้นทันทีจาก cache และมีการขอข้อมูลใหม่ตามมา ไม่ถือว่าข้อมูลเก่ายังสด
      rerender({ skip: 0 });
      await waitFor(() => {
        expect(result.current.isFetching).toBe(true);
      });
      expect(result.current.data).toEqual(stalePage);

      resolveRefetch({ data: freshPage });
      await waitFor(() => {
        expect(result.current.data).toEqual(freshPage);
      });
      expect(httpClient.post).toHaveBeenCalledTimes(3);
    });

    it('should keep the previous page visible while the next page is loading', async () => {
      const pageOne = { total: 20, rows: [{ studentKey: 's1' }] };
      const pageTwo = { total: 20, rows: [{ studentKey: 's11' }] };
      vi.mocked(httpClient.post).mockResolvedValueOnce({ data: pageOne });
      let resolvePageTwo: (response: { data: typeof pageTwo }) => void = () => {};
      vi.mocked(httpClient.post).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolvePageTwo = resolve;
          }),
      );

      const { result, rerender } = renderHook(({ skip }: { skip: number }) => useGoodnessSummary({ skip, take: 10 }), {
        wrapper,
        initialProps: { skip: 0 },
      });
      await waitFor(() => {
        expect(result.current.data).toEqual(pageOne);
      });

      rerender({ skip: 10 });
      await waitFor(() => {
        expect(result.current.isPlaceholderData).toBe(true);
      });
      expect(result.current.isFetching).toBe(true);
      expect(result.current.data).toEqual(pageOne);

      resolvePageTwo({ data: pageTwo });
      await waitFor(() => {
        expect(result.current.isPlaceholderData).toBe(false);
      });
      expect(result.current.data).toEqual(pageTwo);
    });
  });

  describe('useCreateGoodnessRecord', () => {
    it('should create goodness record', async () => {
      const mockData = { id: '1', studentId: 'S1' };
      vi.mocked(httpClient.post).mockResolvedValue({ data: mockData });

      const { result } = renderHook(() => useCreateGoodnessRecord(), { wrapper });

      result.current.mutate({ studentId: 'S1', goodDate: new Date() });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockData);
    });
  });

  describe('useDeleteGoodnessRecord', () => {
    it('should delete goodness record', async () => {
      vi.mocked(httpClient.delete).mockResolvedValue({ data: { success: true } });

      const { result } = renderHook(() => useDeleteGoodnessRecord(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });
  });
});
