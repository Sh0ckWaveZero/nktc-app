import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import httpClient from '@/@core/utils/http';
import { useTeacherCollection } from '../useTeacherCollection';
import { DEFAULT_PAGE_SIZE } from '../../constants';
import type { Teacher } from '../../utils/teacherUtils';

vi.mock('@/@core/utils/http');

interface ListParams {
  q?: string;
  skip?: number;
  take?: number;
}

const buildTeacher = (index: number): Teacher => ({
  id: `t-${index}`,
  teacherId: `T${String(index).padStart(3, '0')}`,
  user: { id: `u-${index}`, username: `user${index}`, role: 'Teacher' },
});

const pageIds = (from: number, to: number) => Array.from({ length: to - from }, (_, index) => `t-${from + index}`);

// Server จำลองที่ทำตามสัญญาของ endpoint จริง: ค้นหาด้วย q แล้วตัดด้วย skip/take พร้อมบอกจำนวนทั้งหมด
const createTeacherServer = (teachers: Teacher[]) => {
  const matching = (q?: string) => {
    const keyword = q?.trim().toLowerCase() ?? '';

    return keyword
      ? teachers.filter((teacher) =>
          [teacher.teacherId, teacher.user?.username].some((field) => field?.toLowerCase().includes(keyword)),
        )
      : teachers;
  };

  return {
    list: (params: ListParams) => {
      const rows = matching(params.q);
      const skip = params.skip ?? 0;

      return { data: { data: rows.slice(skip, skip + (params.take ?? 20)), total: rows.length } };
    },
    // ค่าแต่ละช่องบวกเลขต่างกัน เพื่อให้รู้ว่า hook นำผลช่องไหนไปช่องนั้น
    stats: (q?: string) => {
      const count = matching(q).length;

      return { data: { total: count, active: 100 + count, withClassrooms: 200 + count } };
    },
  };
};

let teachers: Teacher[];

const installServer = () => {
  const server = createTeacherServer(teachers);

  vi.mocked(httpClient.get).mockImplementation(async (url, config) => {
    const params: ListParams = config?.params ?? {};

    return String(url).endsWith('/stats') ? server.stats(params.q) : server.list(params);
  });

  return server;
};

const callsTo = (suffix: string) =>
  vi.mocked(httpClient.get).mock.calls.filter(([url]) => String(url).endsWith(suffix));
const listCalls = () => vi.mocked(httpClient.get).mock.calls.filter(([url]) => !String(url).endsWith('/stats'));
const statsCalls = () => callsTo('/stats');

const idsOf = (result: { current: { teachers: Teacher[] } }) => result.current.teachers.map((teacher) => teacher.id);

const renderCollection = async () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { result } = renderHook(() => useTeacherCollection(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

  await waitFor(() => expect(result.current.isLoading).toBe(false));

  return result;
};

describe('useTeacherCollection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/apps/teacher/list');
    teachers = Array.from({ length: 25 }, (_, index) => buildTeacher(index));
    installServer();
  });

  it('should request only the first page of the table', async () => {
    const result = await renderCollection();

    expect(listCalls()).toHaveLength(1);
    expect(listCalls()[0]?.[1]).toEqual({ params: { skip: 0, take: DEFAULT_PAGE_SIZE } });
    expect(idsOf(result)).toEqual(pageIds(0, DEFAULT_PAGE_SIZE));
    expect(result.current.totalCount).toBe(25);
    expect(result.current.page).toBe(0);
  });

  it('should request the page the table moves to', async () => {
    const result = await renderCollection();

    act(() => result.current.handlePaginationModelChange({ page: 2, pageSize: 10 }));

    await waitFor(() => expect(idsOf(result)).toEqual(pageIds(20, 25)));
    expect(listCalls()).toHaveLength(2);
    expect(listCalls()[1]?.[1]).toEqual({ params: { skip: 20, take: 10 } });
    expect(result.current.page).toBe(2);
  });

  it('should start over from the first row when the page size changes', async () => {
    const result = await renderCollection();

    act(() => result.current.handlePaginationModelChange({ page: 0, pageSize: 25 }));

    await waitFor(() => expect(idsOf(result)).toEqual(pageIds(0, 25)));
    expect(listCalls()[1]?.[1]).toEqual({ params: { skip: 0, take: 25 } });
    expect(result.current.pageSize).toBe(25);
  });

  it('should keep the rows on screen while the next page is loading', async () => {
    const server = installServer();
    let releaseNextPage = () => {};

    vi.mocked(httpClient.get).mockImplementation(async (url, config) => {
      const params: ListParams = config?.params ?? {};
      const response = String(url).endsWith('/stats') ? server.stats(params.q) : server.list(params);

      if (params.skip === DEFAULT_PAGE_SIZE) {
        await new Promise<void>((resolve) => {
          releaseNextPage = resolve;
        });
      }

      return response;
    });
    const result = await renderCollection();

    act(() => result.current.handlePaginationModelChange({ page: 1, pageSize: 10 }));

    await waitFor(() => expect(result.current.isLoading).toBe(true));
    expect(idsOf(result)).toEqual(pageIds(0, 10));

    await act(async () => releaseNextPage());

    await waitFor(() => expect(idsOf(result)).toEqual(pageIds(10, 20)));
    expect(result.current.isLoading).toBe(false);
  });

  it('should send the search to the server once the user stops typing', async () => {
    const result = await renderCollection();

    act(() => {
      result.current.handleFilter('user1');
      result.current.handleFilter('user12');
    });
    expect(listCalls()).toHaveLength(1);

    await waitFor(() => expect(result.current.totalCount).toBe(1));
    expect(listCalls()).toHaveLength(2);
    expect(listCalls()[1]?.[1]).toEqual({ params: { q: 'user12', skip: 0, take: DEFAULT_PAGE_SIZE } });
    expect(idsOf(result)).toEqual(['t-12']);
  });

  it('should go back to the first page when the search changes', async () => {
    const result = await renderCollection();

    act(() => result.current.handlePaginationModelChange({ page: 2, pageSize: 10 }));
    await waitFor(() => expect(result.current.page).toBe(2));

    act(() => result.current.handleFilter('  user24 '));

    await waitFor(() => expect(idsOf(result)).toEqual(['t-24']));
    expect(listCalls()[2]?.[1]).toEqual({ params: { q: 'user24', skip: 0, take: 10 } });
    expect(result.current.page).toBe(0);
  });

  it('should show the counts the server reports for the search', async () => {
    const result = await renderCollection();

    expect(statsCalls()).toHaveLength(1);
    expect(statsCalls()[0]?.[1]).toEqual({ params: undefined });
    expect(result.current).toMatchObject({ allTeacherCount: 25, activeTeacherCount: 125, classroomAssignedCount: 225 });

    act(() => result.current.handleFilter('user24'));

    await waitFor(() => expect(result.current.activeTeacherCount).toBe(101));
    expect(result.current.classroomAssignedCount).toBe(201);
    expect(result.current.allTeacherCount).toBe(25);
    expect(statsCalls()[1]?.[1]).toEqual({ params: { q: 'user24' } });
  });

  it('should go back to the last page that still has rows when the list shrinks', async () => {
    const result = await renderCollection();

    act(() => result.current.handlePaginationModelChange({ page: 2, pageSize: 10 }));
    await waitFor(() => expect(idsOf(result)).toEqual(pageIds(20, 25)));

    teachers.splice(12);
    act(() => result.current.refreshTeachers());

    await waitFor(() => expect(idsOf(result)).toEqual(pageIds(10, 12)));
    expect(result.current.page).toBe(1);
    expect(result.current.totalCount).toBe(12);
    // การรีเฟรชโหลดหน้าเดิมก่อน แล้วจึงขอหน้าสุดท้ายที่เหลือ
    expect(listCalls().map(([, config]) => config?.params)).toEqual([
      { skip: 0, take: 10 },
      { skip: 20, take: 10 },
      { skip: 20, take: 10 },
      { skip: 10, take: 10 },
    ]);
  });

  it('should load again when refreshed', async () => {
    const result = await renderCollection();
    const requestsBeforeRefresh = vi.mocked(httpClient.get).mock.calls.length;

    act(() => result.current.refreshTeachers());

    await waitFor(() => expect(vi.mocked(httpClient.get).mock.calls.length).toBe(requestsBeforeRefresh + 2));
    expect(result.current.isLoading).toBe(false);
  });

  it('should expose the error when loading fails', async () => {
    vi.mocked(httpClient.get).mockRejectedValue(new Error('Network error'));
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(() => useTeacherCollection(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.teachers).toEqual([]);
  });

  it('should restore search, page and pageSize from URL query params and keep them synced', async () => {
    window.history.replaceState(null, '', '/apps/teacher/list?q=user12&pageSize=25');

    const result = await renderCollection();

    expect(result.current.searchValue).toBe('user12');
    expect(result.current.pageSize).toBe(25);
    expect(idsOf(result)).toEqual(['t-12']);
    expect(listCalls()[0]?.[1]).toEqual({ params: { q: 'user12', skip: 0, take: 25 } });

    act(() => result.current.handleFilter(''));
    await waitFor(() => expect(window.location.search).toBe('?pageSize=25'));

    act(() => result.current.handleFilter('nk200'));
    await waitFor(() => expect(window.location.search).toBe('?pageSize=25&q=nk200'));
  });
});
