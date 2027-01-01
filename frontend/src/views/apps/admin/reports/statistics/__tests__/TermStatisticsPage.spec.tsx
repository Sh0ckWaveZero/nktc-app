import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import type { TermStatisticsParams, TermStatisticsResponse } from '@/hooks/queries/useStatistics';
import TermStatisticsPage from '../TermStatisticsPage';

const mockState = vi.hoisted(() => ({
  statistics: undefined as unknown,
  error: null as unknown,
  params: null as unknown,
  calendarSettings: {
    academicYear: 2569,
    selectedTerm: 2,
    term1Start: '2026-05-18',
    term2Start: '2026-10-26',
    term1Name: 'ภาคเรียนที่ 1/2569',
    term2Name: 'ภาคเรียนที่ 2/2569',
    startWeekOnMonday: true,
  } as unknown,
}));

vi.mock('@/hooks/queries/useAcademicCalendar', () => ({
  useAcademicCalendarSettings: () => ({ data: mockState.calendarSettings }),
}));

vi.mock('@/hooks/queries', () => ({
  useDepartments: () => ({ data: [{ id: 'd1', name: 'ช่างยนต์' }] }),
  usePrograms: () => ({ data: [{ id: 'p1', name: 'เทคนิคเครื่องกล', departmentId: 'd1' }] }),
  useTermStatistics: (params: TermStatisticsParams) => {
    mockState.params = params;
    return { data: mockState.statistics, error: mockState.error, isLoading: false };
  },
}));

vi.mock('next/dynamic', () => ({ default: () => () => <div data-testid='chart' /> }));

vi.mock('@/@core/components/mui/date-picker-thai', () => ({
  default: ({ id, label, onChange }: { id: string; label: string; onChange: (date: Date) => void }) => (
    <button id={id} onClick={() => onChange(new Date(2999, 0, 1))}>
      {label}
    </button>
  ),
}));

// happy-dom ไม่มี layout: ให้ DataGrid เห็นพื้นที่แสดงผลก่อน virtualization
const RECT = { x: 0, y: 0, top: 0, left: 0, right: 1200, bottom: 800, width: 1200, height: 800, toJSON: () => ({}) };

Object.defineProperties(HTMLElement.prototype, {
  getBoundingClientRect: { configurable: true, value: () => RECT },
  clientWidth: { configurable: true, get: () => RECT.width },
  clientHeight: { configurable: true, get: () => RECT.height },
  offsetWidth: { configurable: true, get: () => RECT.width },
  offsetHeight: { configurable: true, get: () => RECT.height },
});

const teachers = Array.from({ length: 12 }, (_, index) => ({
  teacherDbId: `t${index}`,
  teacherId: `T${index}`,
  teacherName: `ครูคนที่ ${index}`,
  department: 'ช่างยนต์',
  program: null,
  checkInCount: index === 11 ? 0 : 20 - index,
  lastCheckInDate: null,
  isActive: index !== 11,
}));

const makeStatistics = (): TermStatisticsResponse => {
  const dailyBreakdown = [
    { date: '2026-12-01', present: 90, absent: 10 },
    { date: '2026-12-02', present: 60, absent: 40 },
  ].map((day) => ({
    ...day,
    late: 0,
    leave: 0,
    internship: 0,
    checkedRecords: 100,
    totalStudents: 120,
    attendanceRate: day.present,
  }));

  return {
    summary: {
      dateRange: { startDate: '2026-12-01', endDate: '2026-12-28' },
      scope: { totalStudents: 120, totalTeachers: 12 },
    },
    studentCheckInStats: {
      totalStudents: 120,
      totalCheckInDays: 2,
      checkedRecords: 200,
      studentsCheckedIn: 150,
      studentsNotCheckedIn: 50,
      averageAttendanceRate: 75,
      checkInPercentage: 75,
      notCheckedInPercentage: 25,
      totals: { present: 150, absent: 50, late: 0, leave: 0, internship: 0 },
    },
    teacherUsageStats: {
      totalTeachers: 12,
      activeTeachers: 11,
      inactiveTeachers: 1,
      activePercentage: 91.67,
      inactivePercentage: 8.33,
      teacherActivityDetails: teachers,
    },
    dailyChartData: dailyBreakdown,
    dailyBreakdown,
  };
};

const renderPage = () =>
  render(
    <ThemeProvider theme={appTheme}>
      <TermStatisticsPage />
    </ThemeProvider>,
  );

describe('TermStatisticsPage', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/apps/admin/reports/statistics');
    mockState.statistics = makeStatistics();
    mockState.error = null;
  });

  it('opens the list of only the teachers without a check-in from the overview', () => {
    renderPage();
    expect(screen.queryByRole('grid')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'ดูครูที่ยังไม่เช็คชื่อ' }));

    const rows = within(screen.getByRole('grid')).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent('ครูคนที่ 11');
  });

  it('shows the newest day first and marks a day under the follow-up rate', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'ตารางรายวัน' }));

    const rows = within(screen.getByRole('grid')).getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('60.00%');
    expect(rows[0]).toHaveTextContent('ต้องติดตาม');
    expect(rows[1]).not.toHaveTextContent('ต้องติดตาม');
  });

  it('warns about a reversed range and does not query it', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'วันที่เริ่มต้น' }));

    expect(screen.getByRole('alert')).toHaveTextContent('วันที่เริ่มต้นต้องไม่อยู่หลังวันที่สิ้นสุด');
    expect(mockState.params).toMatchObject({ startDate: '' });
  });

  it('shows the error of a failed request', () => {
    mockState.statistics = undefined;
    mockState.error = new Error('โหลดไม่สำเร็จ');
    renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent('โหลดไม่สำเร็จ');
    expect(screen.getByRole('button', { name: 'ดาวน์โหลด Excel' })).toBeDisabled();
  });

  it('excludes weekend outliers from the lowest day and explains the excluded count', () => {
    const base = makeStatistics();
    const withSunday = [
      ...base.dailyBreakdown,
      {
        date: '2026-12-06', // Sunday
        present: 0,
        absent: 14,
        late: 0,
        leave: 0,
        internship: 0,
        checkedRecords: 14,
        totalStudents: 120,
        attendanceRate: 0,
      },
    ];
    mockState.statistics = {
      ...base,
      studentCheckInStats: { ...base.studentCheckInStats, totalCheckInDays: 3 },
      dailyChartData: withSunday,
      dailyBreakdown: withSunday,
    };

    renderPage();

    expect(screen.getByText('3 วัน')).toBeInTheDocument();
    expect(screen.getByText('60.00%')).toBeInTheDocument();
    expect(screen.queryByText('0.00%')).toBeNull();
    expect(screen.getByText(/ไม่แสดงวันเสาร์-อาทิตย์หรือวันเช็คชื่อน้อยผิดปกติ 1 วัน/)).toBeInTheDocument();
  });

  it('shows term1 and term2 buttons from calendar settings and applies their date ranges', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'ภาคเรียนที่ 1/2569' }));
    expect(mockState.params).toMatchObject({ startDate: '2026-05-18', endDate: '2026-10-25' });

    fireEvent.click(screen.getByRole('button', { name: 'ภาคเรียนที่ 2/2569' }));
    expect(mockState.params).toMatchObject({ startDate: '2026-10-26' });
  });
});
