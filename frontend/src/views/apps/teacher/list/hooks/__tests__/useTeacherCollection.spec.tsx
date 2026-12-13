import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import httpClient from '@/@core/utils/http';
import { useTeacherCollection } from '../useTeacherCollection';
import { ITEMS_PER_PAGE, TEACHER_LIST_MAX_ROWS } from '../../constants';
import type { Teacher } from '../../utils/teacherUtils';

const viewport = vi.hoisted(() => ({ isMobile: false }));

vi.mock('@/@core/utils/http');
vi.mock('@/@core/hooks/useResponsive', () => ({
  useResponsive: () => ({
    isMobile: viewport.isMobile,
    isTablet: false,
    isDesktop: false,
    isLarge: false,
    mounted: true,
  }),
}));

const buildTeachers = (count: number): Teacher[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `t-${index}`,
    teacherId: `T${String(index).padStart(3, '0')}`,
    user: { id: `u-${index}`, username: `user${index}`, role: 'Teacher' },
  }));

const teachers = buildTeachers(15);

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const renderCollection = async () => {
  const wrapper = createWrapper();
  const { result } = renderHook(() => useTeacherCollection(), { wrapper });

  await waitFor(() => expect(result.current.isPending).toBe(false));

  return result;
};

describe('useTeacherCollection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    viewport.isMobile = false;
    vi.mocked(httpClient.get).mockResolvedValue({ data: teachers, total: teachers.length });
  });

  it('should load the full list once with the row limit', async () => {
    const result = await renderCollection();

    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith(expect.any(String), { params: { take: TEACHER_LIST_MAX_ROWS } });
    expect(result.current.teachers).toHaveLength(15);
    expect(result.current.isError).toBe(false);
  });

  it('should filter on the client without sending another request', async () => {
    const result = await renderCollection();

    act(() => result.current.handleFilter('T001'));

    expect(result.current.teachers.map((teacher) => teacher.id)).toEqual(['t-1']);
    expect(httpClient.get).toHaveBeenCalledTimes(1);
  });

  it('should restore the full list when the search is cleared', async () => {
    const result = await renderCollection();

    act(() => result.current.handleFilter('T001'));
    act(() => result.current.handleFilter(''));

    expect(result.current.teachers).toHaveLength(15);
    expect(httpClient.get).toHaveBeenCalledTimes(1);
  });

  it('should expose the error when loading fails', async () => {
    vi.mocked(httpClient.get).mockRejectedValue(new Error('Network error'));

    const wrapper = createWrapper();
    const { result } = renderHook(() => useTeacherCollection(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.teachers).toEqual([]);
  });

  it('should refetch when refreshed', async () => {
    const result = await renderCollection();

    act(() => result.current.refreshTeachers());

    await waitFor(() => expect(httpClient.get).toHaveBeenCalledTimes(2));
    expect(result.current.isPending).toBe(false);
  });

  it('should not page the list on desktop', async () => {
    const result = await renderCollection();

    act(() => result.current.handleLoadMore());

    expect(result.current.displayedTeachers).toEqual([]);
  });

  it('should show one page at a time on mobile', async () => {
    viewport.isMobile = true;
    const result = await renderCollection();

    expect(result.current.displayedTeachers).toHaveLength(ITEMS_PER_PAGE);

    act(() => result.current.handleLoadMore());

    expect(result.current.displayedTeachers).toHaveLength(15);
  });

  it('should go back to the first page when the search changes on mobile', async () => {
    viewport.isMobile = true;
    const result = await renderCollection();

    act(() => result.current.handleLoadMore());
    expect(result.current.displayedTeachers).toHaveLength(15);

    act(() => result.current.handleFilter(''));
    expect(result.current.displayedTeachers).toHaveLength(ITEMS_PER_PAGE);
  });
});
