import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { Suspense, lazy } from 'react';
import type { ComponentProps, ComponentType } from 'react';
import { createAppAbility } from '@/configs/acl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import type { TermStatisticsResponse } from '@/hooks/queries/useStatistics';
import type { AdminVisitSummaryRow } from '@/hooks/queries/useVisits';
import AdminHomePage from '../AdminHomePage';

const mockState = vi.hoisted(() => ({
  user: null as { account?: { firstName?: string; lastName?: string } } | null,
  statistics: undefined as unknown,
  statisticsError: null as unknown,
  isLoadingStatistics: false,
  visitRows: [] as unknown[],
  visitError: null as unknown,
  isLoadingVisits: false,
}));

const { enabledRequests, recordEnabled } = vi.hoisted(() => {
  const enabledRequests: Record<string, boolean | undefined> = {};
  const recordEnabled = (name: string, options?: { enabled?: boolean }) => {
    enabledRequests[name] = options?.enabled;
    return {};
  };
  return { enabledRequests, recordEnabled };
});

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: mockState.user }),
}));

vi.mock('@/hooks/queries/useStatistics', () => ({
  useTermStatistics: (_params: unknown, options?: { enabled?: boolean }) => ({
    ...recordEnabled('statistics', options),
    data: mockState.statistics as TermStatisticsResponse | undefined,
    error: mockState.statisticsError,
    isLoading: mockState.isLoadingStatistics,
  }),
}));

vi.mock('@/hooks/queries/useVisits', () => ({
  useAdminVisitSummaryReport: (_params: unknown, options?: { enabled?: boolean }) => ({
    ...recordEnabled('visits', options),
    data: mockState.visitRows as AdminVisitSummaryRow[],
    error: mockState.visitError,
    isLoading: mockState.isLoadingVisits,
  }),
}));

vi.mock('next/link', () => ({
  default: ({ children, href = '/', onClick, ...rest }: ComponentProps<'a'>) => (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));

vi.mock('next/dynamic', () => ({
  default: (loader: () => Promise<{ default: ComponentType }>) => lazy(() => loader()),
}));

vi.mock('@/@core/components/dashboard/PillBarsChart', () => ({
  default: ({ 'aria-label': ariaLabel }: { 'aria-label': string }) => (
    <div data-testid='pill-bars-chart' role='img' aria-label={ariaLabel} />
  ),
}));

vi.mock('@/@core/components/icon', () => {
  const stubIcon = () => null;
  return { default: stubIcon, ColorIcon: stubIcon };
});

const statisticsData: TermStatisticsResponse = {
  summary: {
    dateRange: { startDate: '2026-12-01', endDate: '2026-12-28' },
    scope: { totalStudents: 320, totalTeachers: 48 },
  },
  studentCheckInStats: {
    totalStudents: 320,
    totalCheckInDays: 16,
    checkedRecords: 4120,
    studentsCheckedIn: 300,
    studentsNotCheckedIn: 20,
    averageAttendanceRate: 93.5,
    checkInPercentage: 94,
    notCheckedInPercentage: 6,
    totals: { present: 4000, late: 60, leave: 30, absent: 20, internship: 10 },
  },
  teacherUsageStats: {
    totalTeachers: 48,
    activeTeachers: 40,
    inactiveTeachers: 8,
    activePercentage: 83,
    inactivePercentage: 17,
    teacherActivityDetails: [
      {
        teacherDbId: 't-1',
        teacherId: 'T0001',
        teacherName: 'สมชาย ใจดี',
        department: 'แผนกวิชาทั่วไป',
        program: null,
        checkInCount: 16,
        lastCheckInDate: '2026-12-28',
        isActive: true,
      },
      {
        teacherDbId: 't-2',
        teacherId: 'T0002',
        teacherName: 'สมหญิง เก่งมาก',
        department: null,
        program: null,
        checkInCount: 0,
        lastCheckInDate: null,
        isActive: false,
      },
    ],
  },
  dailyChartData: [],
  dailyBreakdown: [
    {
      date: '2026-12-27',
      attendanceRate: 90.5,
      checkedRecords: 300,
      present: 290,
      absent: 4,
      late: 4,
      leave: 2,
      internship: 0,
      totalStudents: 320,
    },
    {
      date: '2026-12-28',
      attendanceRate: 95.5,
      checkedRecords: 310,
      present: 300,
      absent: 4,
      late: 4,
      leave: 2,
      internship: 0,
      totalStudents: 320,
    },
  ],
};

const visitRowsData: AdminVisitSummaryRow[] = [
  {
    id: 'v-1',
    teacherName: 'สมหมาย รักบ้าน',
    visitDate: '2026-12-20',
    latestRecordedAt: '2026-12-22T10:00:00Z',
    departmentName: 'แผนกวิชาทั่วไป',
    classroomName: 'ม.1/1',
    recordedStudentCount: 30,
    studentCount: 32,
  },
];

const pageRules = [
  { action: 'read' as const, subject: 'admin-statistics-page' },
  { action: 'read' as const, subject: 'admin-report-check-in-page' },
  { action: 'read' as const, subject: 'student-page' },
];
const ability = createAppAbility([
  ...pageRules,
  { action: 'manage', subject: ['statistics.read', 'visits.read', 'visits.all'] },
]);

const renderPage = (value = ability) =>
  render(
    <Suspense fallback={null}>
      <ThemeProvider theme={appTheme}>
        <AbilityContext.Provider value={value}>
          <AdminHomePage />
        </AbilityContext.Provider>
      </ThemeProvider>
    </Suspense>,
  );

beforeEach(() => {
  mockState.user = { account: { firstName: 'ผู้ดูแล', lastName: 'ระบบ' } };
  mockState.statistics = statisticsData;
  mockState.statisticsError = null;
  mockState.isLoadingStatistics = false;
  mockState.visitRows = visitRowsData;
  mockState.visitError = null;
  mockState.isLoadingVisits = false;
});

describe('AdminHomePage', () => {
  it('renders one greeting h1, every widget title as h2 and the chart', async () => {
    renderPage();

    await screen.findByTestId('pill-bars-chart');

    const h1Elements = document.querySelectorAll('h1');

    expect(h1Elements).toHaveLength(1);
    expect(h1Elements[0].textContent).toMatch(/^สวัสดีตอน/);

    const headingTitles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

    expect(headingTitles).toEqual(
      expect.arrayContaining(['อัตราการเข้าแถวหน้าเสาธง', 'ครูที่เช็คชื่อ', 'เยี่ยมบ้าน', 'ครูที่เช็คชื่อมากที่สุด']),
    );
    expect(headingTitles.some((title) => title?.includes('ครูที่ยังไม่เช็คชื่อ'))).toBe(true);
  });

  it('renders quick actions only for the subjects the user can read', async () => {
    renderPage();

    await screen.findByTestId('pill-bars-chart');

    expect(screen.getByRole('link', { name: 'สถิติการใช้งานระบบ' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'รายงานเสาธงรายวัน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ข้อมูลนักเรียน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ดูรายงานรายวัน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ดูสถิติ' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'จัดการห้องเรียน' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'ข้อมูลครูและบุคลากร' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'ดูรายงานเยี่ยมบ้าน' })).not.toBeInTheDocument();
  });

  it('renders the follow-up and top teacher rows from the statistics', async () => {
    renderPage();

    await screen.findByTestId('pill-bars-chart');

    const followUpRow = document.getElementById('admin-home-follow-up-row-t-2');

    expect(followUpRow).not.toBeNull();
    expect(followUpRow).toHaveTextContent('สมหญิง เก่งมาก');
    expect(document.getElementById('admin-home-top-teacher-row-t-1')).toHaveTextContent('สมชาย ใจดี');
    expect(screen.getByText('8 คน')).toBeInTheDocument();
  });

  it('neither requests nor shows the statistics and visits that the role may not read', () => {
    renderPage(createAppAbility(pageRules));

    expect(enabledRequests).toEqual({ statistics: false, visits: false });
    expect(screen.queryByRole('heading', { name: 'อัตราการเข้าแถวหน้าเสาธง' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'เยี่ยมบ้าน' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ข้อมูลนักเรียน' })).toBeInTheDocument();
  });

  it('shows the statistics and visit alerts when both requests fail', () => {
    mockState.statistics = undefined;
    mockState.statisticsError = { message: 'โหลดสถิติไม่สำเร็จ' };
    mockState.visitError = { message: 'โหลดเยี่ยมบ้านไม่สำเร็จ' };

    renderPage();

    const alerts = screen.getAllByRole('alert');

    expect(alerts).toHaveLength(2);
    expect(alerts[0]).toHaveTextContent('โหลดสถิติไม่สำเร็จ');
    expect(alerts[1]).toHaveTextContent('โหลดเยี่ยมบ้านไม่สำเร็จ');
  });
});
