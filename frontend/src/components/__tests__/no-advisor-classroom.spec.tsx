import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { createAppAbility } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import RecordBadnessIndividualPage from '@/views/apps/record-badness/individual/RecordBadnessIndividualPage';
import RecordGoodnessIndividualPage from '@/views/apps/record-goodness/individual/RecordGoodnessIndividualPage';
import ActivityCheckInEntry from '@/views/apps/reports/activity-check-in/components/ActivityCheckInEntry';
import ActivityCheckInDailyReportPage from '@/views/apps/reports/activity-check-in/daily/ActivityCheckInDailyReportPage';
import ActivityCheckInSummaryReportPage from '@/views/apps/reports/activity-check-in/summary/ActivityCheckInSummaryReportPage';
import CheckInReportPage from '@/views/apps/reports/check-in/CheckInReportPage';
import CheckInDailyReportPage from '@/views/apps/reports/check-in/daily/CheckInDailyReportPage';
import CheckInSummaryReportPage from '@/views/apps/reports/check-in/summary/CheckInSummaryReportPage';
import SdqAssessmentPage from '@/views/apps/visit/sdq/SdqAssessmentPage';

const { push, toastError, auth, teacherStudents } = vi.hoisted(() => ({
  push: vi.fn(),
  toastError: vi.fn(),
  auth: {
    user: { id: 'u', role: 'Teacher', teacher: { id: 't' }, teacherOnClassroom: [] },
    loading: false,
    isInitialized: true,
  },
  teacherStudents: { value: {} as Record<string, unknown> },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('react-toastify', () => ({ toast: { error: toastError } }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('@/hooks/queries/useTeachers', async (original) => ({
  ...(await original<object>()),
  useTeacherStudents: () => teacherStudents.value,
}));
vi.mock('@/hooks/queries/useVisits', async (original) => ({
  ...(await original<object>()),
  useTeacherVisitStudents: () => ({ data: [], isLoading: false, isFetching: false }),
}));
vi.mock('@/hooks/features/check-in/useCheckInReport', () => ({
  useCheckInReport: () => ({ classrooms: [], currentStudents: [], selectedDate: new Date(), classroomLoading: false }),
}));
vi.mock('@/views/apps/reports/check-in/components/attendance-tasks', () => ({
  default: ({ empty }: { empty?: React.ReactNode }) => <div>{empty}</div>,
}));

const ability = createAppAbility([{ action: 'manage', subject: 'all' }]);
const show = (Page: ComponentType) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider theme={appTheme}>
        <AbilityContext.Provider value={ability}>
          <Page />
        </AbilityContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  push.mockClear();
  toastError.mockClear();
  teacherStudents.value = { data: { classrooms: [] }, isLoading: false, isError: false };
});

it.each<[string, ComponentType]>([
  ['activity check-in', ActivityCheckInEntry],
  ['flagpole daily report', CheckInDailyReportPage],
  ['activity daily report', ActivityCheckInDailyReportPage],
  ['flagpole summary', CheckInSummaryReportPage],
  ['activity summary', ActivityCheckInSummaryReportPage],
  ['goodness record', RecordGoodnessIndividualPage],
  ['badness record', RecordBadnessIndividualPage],
  ['SDQ', SdqAssessmentPage],
])('%s explains the missing classroom in place, without an alert or a redirect', (_name, Page) => {
  show(Page);
  expect(screen.getByText('ยังไม่มีห้องที่ปรึกษา')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(toastError).not.toHaveBeenCalled();
  expect(push).not.toHaveBeenCalled();
});

it('puts the notice inside the delegated tasks card on the check-in page', () => {
  show(CheckInReportPage);
  expect(screen.getByText('ไม่มีงานเช็กชื่อแทนในวันที่เลือก')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('does not report a failed load as a missing classroom', () => {
  teacherStudents.value = { data: undefined, isLoading: false, isError: true, refetch: vi.fn() };
  show(ActivityCheckInEntry);
  expect(screen.queryByText('ยังไม่มีห้องที่ปรึกษา')).toBeNull();
  expect(screen.getByRole('button', { name: /ลอง/ })).toBeInTheDocument();
});
