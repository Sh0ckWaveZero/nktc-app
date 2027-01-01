import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useStudentBadnessRecords, useDeleteBadnessRecord } from '../useBadness';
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

describe('useBadness', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  describe('useStudentBadnessRecords', () => {
    it('should fetch badness records for student', async () => {
      const mockData = [{ id: '1', studentId: 'S1', badDate: new Date() }];
      vi.mocked(httpClient.get).mockResolvedValue({ data: mockData });

      const { result } = renderHook(() => useStudentBadnessRecords('S1'), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockData);
    });

    it('should not fetch when studentId is empty', () => {
      const { result } = renderHook(() => useStudentBadnessRecords(''), { wrapper });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('useDeleteBadnessRecord', () => {
    it('should delete badness record', async () => {
      vi.mocked(httpClient.delete).mockResolvedValue({ data: { success: true } });

      const { result } = renderHook(() => useDeleteBadnessRecord(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });
  });
});
