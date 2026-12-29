import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMongoAbility } from '@casl/ability';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify';

import AbilityContext from '@/layouts/components/acl/AbilityContext';
import type { GoodnessSummaryResponse, GoodnessSummaryRow } from '@/hooks/queries/useGoodness';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { goodnessIndividualStore } from '@/store/index';
import GoodnessSummaryReportPage from '../GoodnessSummaryReportPage';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { ThemeProvider } from '@mui/material/styles';

const hoisted = vi.hoisted(() => ({
  useGoodnessSummary: vi.fn(),
  deleteGoodnessIndividualById: vi.fn(),
  resetAllGoodnessRecords: vi.fn(),
}));

// ใช้ store จริง (หน้าเลือกค่าด้วย selector + shallow ซึ่งต้องเป็น createWithEqualityFn)
// เปลี่ยนเฉพาะ action ที่ยิง API ออกไป
const storeActions = goodnessIndividualStore.getState();
const originalStoreActions = {
  deleteGoodnessIndividualById: storeActions.deleteGoodnessIndividualById,
  resetAllGoodnessRecords: storeActions.resetAllGoodnessRecords,
};

vi.mock('@/hooks/queries/useGoodness', () => ({ useGoodnessSummary: hoisted.useGoodnessSummary }));

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1', role: 'Admin' } }) }));

// ตัด dependency ของ dialog เดิมออก เหลือเฉพาะสิ่งที่หน้าส่งเข้าไป (info) และรับกลับมา (onDeleted)
vi.mock('@/views/apps/student/view/TimelineGoodness', () => ({
  default: ({
    info,
    onDeleted,
  }: {
    info: Array<{ id: string; goodnessDetail: string | null }>;
    onDeleted?: (id: string) => void;
  }) => (
    <ul aria-label='timeline'>
      {info.map((record) => (
        <li key={record.id}>
          {record.goodnessDetail}
          <button type='button' onClick={() => onDeleted?.(record.id)}>
            delete {record.id}
          </button>
        </li>
      ))}
    </ul>
  ),
}));

// happy-dom ไม่มี layout: ให้ DataGrid เห็นพื้นที่แสดงผลก่อน virtualization
const RECT = {
  x: 0,
  y: 0,
  top: 0,
  left: 0,
  right: 1200,
  bottom: 800,
  width: 1200,
  height: 800,
  toJSON: () => ({}),
};

Object.defineProperties(HTMLElement.prototype, {
  getBoundingClientRect: { configurable: true, value: () => RECT },
  clientWidth: { configurable: true, get: () => RECT.width },
  clientHeight: { configurable: true, get: () => RECT.height },
  offsetWidth: { configurable: true, get: () => RECT.width },
  offsetHeight: { configurable: true, get: () => RECT.height },
});

const makeRow = (overrides: Partial<GoodnessSummaryRow> & { studentKey: string }): GoodnessSummaryRow => ({
  runningNumber: 1,
  studentCode: '68001',
  title: 'เด็กหญิง',
  firstName: 'สมหญิง',
  lastName: 'ใจดี',
  classroomName: 'ปวช.1/1',
  goodnessScore: 20,
  records: [],
  ...overrides,
});

const PAGE_ONE: GoodnessSummaryResponse = {
  total: 11,
  rows: [
    makeRow({
      studentKey: 's1',
      runningNumber: 1,
      goodnessScore: 75,
      records: [
        { id: 'r1', goodnessDetail: 'เก็บขยะ', goodnessScore: 5, goodDate: null, image: null },
        { id: 'r2', goodnessDetail: 'ช่วยเพื่อน', goodnessScore: 5, goodDate: null, image: null },
      ],
    }),
  ],
};

const PAGE_TWO: GoodnessSummaryResponse = {
  total: 11,
  rows: [
    makeRow({ studentKey: 's11', runningNumber: 11, studentCode: '68011', firstName: 'ประยุทธ์', lastName: 'ใจกล้า' }),
  ],
};

function respondWith(pages: Record<number, GoodnessSummaryResponse>) {
  hoisted.useGoodnessSummary.mockImplementation((params: { skip: number; take: number }) => ({
    data: pages[params.skip] ?? PAGE_ONE,
    isFetching: false,
    error: null,
  }));
}

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const ability = createMongoAbility([
    { action: 'read', subject: 'student-goodness-summary-report' },
    { action: 'manage', subject: 'goodness.delete' },
    { action: 'manage', subject: 'goodness.all' },
  ]);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={appTheme}>
        <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );

  return render(<GoodnessSummaryReportPage />, { wrapper });
}

async function findRenderedGrid(): Promise<HTMLElement> {
  const grid = await screen.findByRole('grid');
  await waitFor(() => expect(within(grid).getByText('@68001')).toBeInTheDocument());

  return grid;
}

describe('GoodnessSummaryReportPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hoisted.useGoodnessSummary.mockReset();
    hoisted.deleteGoodnessIndividualById.mockReset();
    goodnessIndividualStore.setState({
      deleteGoodnessIndividualById: hoisted.deleteGoodnessIndividualById,
      resetAllGoodnessRecords: hoisted.resetAllGoodnessRecords,
    });
  });

  afterEach(() => {
    // ถอด component ออกก่อนคืนค่า store ไม่งั้นหน้าที่ยัง mount อยู่จะ re-render นอก act()
    cleanup();
    vi.restoreAllMocks();
    goodnessIndividualStore.setState(originalStoreActions);
  });

  it('แสดงอันดับจากข้อมูลที่สรุปฝั่ง server แล้ว และเปิดรายละเอียดของนักเรียนแถวนั้น', async () => {
    respondWith({ 0: PAGE_ONE });

    renderPage();

    expect(hoisted.useGoodnessSummary).toHaveBeenCalledWith({ skip: 0, take: 10 });

    const grid = await findRenderedGrid();

    expect(within(grid).getByText('เด็กหญิงสมหญิง ใจดี')).toBeInTheDocument();
    expect(within(grid).getByText('ปวช.1/1')).toBeInTheDocument();
    expect(within(grid).getByText('75')).toBeInTheDocument();

    fireEvent.click(within(grid).getByRole('button', { name: /^ตัวเลือกของ/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'ดูรายละเอียด' }));

    const timeline = await screen.findByRole('list', { name: 'timeline' });
    expect(within(timeline).getByText('เก็บขยะ')).toBeInTheDocument();
    expect(within(timeline).getByText('ช่วยเพื่อน')).toBeInTheDocument();
  });

  it('กดหน้าถัดไปแล้วขอหน้าถัดไปจาก server และแสดงเลขลำดับต่อเนื่อง', async () => {
    respondWith({ 0: PAGE_ONE, 10: PAGE_TWO });

    renderPage();

    const grid = await findRenderedGrid();

    // ปุ่ม pagination อยู่ที่ footer ซึ่งอยู่นอก element role="grid"
    fireEvent.click(screen.getByRole('button', { name: 'ไปหน้าถัดไป' }));

    await waitFor(() => expect(hoisted.useGoodnessSummary).toHaveBeenLastCalledWith({ skip: 10, take: 10 }));

    const secondPageRow = (await within(grid).findByText('@68011')).closest('[role="row"]') as HTMLElement;
    expect(within(secondPageRow).getByText('11')).toBeInTheDocument();
    expect(within(grid).queryByText('@68001')).not.toBeInTheDocument();
  });

  it('ลบบันทึกผ่าน dialog ยืนยันแล้วให้ cache ของสรุปถูก invalidate', async () => {
    respondWith({ 0: PAGE_ONE });
    hoisted.deleteGoodnessIndividualById.mockResolvedValue({ status: 204 });
    const invalidateQueries = vi
      .spyOn(QueryClient.prototype, 'invalidateQueries')
      .mockResolvedValue(undefined as never);

    renderPage();

    const grid = await findRenderedGrid();

    fireEvent.click(within(grid).getByRole('button', { name: /^ตัวเลือกของ/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'ดูรายละเอียด' }));
    fireEvent.click(await screen.findByRole('button', { name: 'delete r1' }));

    const confirmDialog = (await screen.findByText('ยืนยันการลบบันทึกความดี')).closest('[role="dialog"]') as HTMLElement;

    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'ลบบันทึก' }));

    await waitFor(() => expect(hoisted.deleteGoodnessIndividualById).toHaveBeenCalledWith('r1'));
    await waitFor(() => expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.goodness.all }));
  });

  it('แจ้งผู้ใช้เมื่อโหลดสรุปไม่สำเร็จ แทนที่จะเห็นเป็นตารางว่างเงียบ ๆ', async () => {
    hoisted.useGoodnessSummary.mockReturnValue({ data: undefined, isFetching: false, error: new Error('boom') });
    const toastError = vi.spyOn(toast, 'error').mockImplementation(() => 'toast-id');

    renderPage();

    await waitFor(() => expect(toastError).toHaveBeenCalledTimes(1));
    expect(toastError).toHaveBeenCalledWith('โหลดข้อมูลสรุปความดีไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
  });

  it('ปิดปุ่มรีเซตเมื่อไม่มีข้อมูล', async () => {
    respondWith({ 0: { total: 0, rows: [] } });

    renderPage();

    await waitFor(() => expect(document.getElementById('reset-all-goodness-summary-button')).toBeDisabled());
  });

  it('ไม่ render ตัวหน้าเมื่อไม่มีสิทธิ์อ่าน', () => {
    respondWith({ 0: PAGE_ONE });
    const queryClient = new QueryClient();
    const ability = createMongoAbility([]);

    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={appTheme}>
          <AbilityContext.Provider value={ability}>
            <GoodnessSummaryReportPage />
          </AbilityContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
