import type { ComponentType } from 'react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import FlagpoleDailyReportPage from '../activity-check-in/daily/ActivityCheckInDailyReportPage';
import ActivitySummaryReportPage from '../activity-check-in/summary/ActivityCheckInSummaryReportPage';
import ActivityDailyReportPage from '../check-in/daily/CheckInDailyReportPage';
import FlagpoleSummaryReportPage from '../check-in/summary/CheckInSummaryReportPage';
import { appTheme } from '@/@core/theme/__tests__/fixtures';

const http = vi.hoisted(() => ({ get: vi.fn() }));
const auth = vi.hoisted(() => ({
  user: { id: 'user-1', role: 'Teacher', teacherOnClassroom: ['room-a'], teacher: { id: 'teacher-1' } },
}));

vi.mock('@/@core/utils/http', () => ({ default: http, http }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('@/hooks/useRole', () => ({ useRole: () => ({ isAdmin: false }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@mui/x-data-grid', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@mui/x-data-grid')>()),
  DataGrid: ({ rows, loading }: { rows: { id: string }[]; loading: boolean }) => (
    <div data-testid='grid'>{loading ? 'loading' : `rows:${rows.length}`}</div>
  ),
}));

const CLASSROOMS = [{ id: 'room-a', name: 'ห้อง A', students: [] }];
const ROW = {
  id: '1',
  student: { id: '1', studentId: '1001' },
  account: { title: 'นาย', firstName: 'ชื่อ', lastName: 'สกุล' },
  checkInStatus: 'present',
};
const ERROR_TEXT = 'โหลดรายงานไม่สำเร็จ';

let failing: RegExp | null;

const renderPage = (Page: ComponentType, subject: string) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } })}>
      <ThemeProvider theme={appTheme}>
        <AbilityContext.Provider value={buildAbilityFor('Teacher', subject)}>
          <Page />
        </AbilityContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  http.get.mockImplementation(async (url: string) => {
    if (failing?.test(url)) throw new Error('500');
    if (/daily-report/.test(url)) return { data: [{ id: 'room-a', students: [ROW], reportCheckIn: null }] };
    if (/summary-report/.test(url)) return { data: [ROW] };
    return { data: CLASSROOMS };
  });
});

describe.each([
  ['activity daily', ActivityDailyReportPage, 'daily-check-in-report-activity-page', /daily-report/],
  ['flagpole daily', FlagpoleDailyReportPage, 'report-check-in-daily-page', /daily-report/],
  ['activity summary', ActivitySummaryReportPage, 'summary-check-in-report-activity-page', /summary-report/],
  ['flagpole summary', FlagpoleSummaryReportPage, 'report-check-in-summary-page', /summary-report/],
])('%s report', (_name, Page, subject, reportUrl) => {
  it.each([
    ['report', reportUrl],
    ['classroom', /classroom/],
  ])('says the %s request failed, then recovers on retry', async (_request, url) => {
    failing = url;
    renderPage(Page, subject);

    expect(await screen.findByText(ERROR_TEXT)).toBeInTheDocument();
    expect(screen.queryByTestId('grid')).toBeNull();

    failing = null;
    fireEvent.click(screen.getByRole('button', { name: 'ลองใหม่' }));

    await waitFor(() => expect(screen.getByTestId('grid')).toHaveTextContent('rows:1'));
    expect(screen.queryByText(ERROR_TEXT)).toBeNull();
  });
});
