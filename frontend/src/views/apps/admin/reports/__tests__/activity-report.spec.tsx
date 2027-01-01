import type { ComponentProps, ReactElement } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';
import AttendanceReport from '../check-in/attendance-report';

const { fetchActivity, exportReport } = vi.hoisted(() => ({ fetchActivity: vi.fn(), exportReport: vi.fn() }));
vi.mock('@/store/index', () => ({
  useActivityCheckInStore: () => fetchActivity,
  useReportCheckInStore: () => fetchActivity,
}));
vi.mock('../activity-check-in/report-utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../activity-check-in/report-utils')>()),
  exportAdminCheckInReport: exportReport,
}));
vi.mock('@/@core/components/mui/date-picker-thai', () => ({ default: () => null }));
vi.mock('../check-in/CustomPickersDay', () => ({ default: () => null }));

// The grid measures itself to decide what to draw, and a test DOM has no size
vi.mock('@mui/x-data-grid', async (importOriginal) => {
  const original = await importOriginal<typeof import('@mui/x-data-grid')>();
  return {
    ...original,
    DataGrid: (props: ComponentProps<typeof original.DataGrid>) => (
      <original.DataGrid {...props} disableVirtualization />
    ),
  };
});

const renderReport = (report: ReactElement) => render(<ThemeProvider theme={appTheme}>{report}</ThemeProvider>);

describe('admin activity reports', () => {
  it.each(['daily', 'weekly', 'monthly'] as const)(
    'loads, filters and exports the selected %s activity',
    async (period) => {
      const room = {
        id: '1',
        name: 'ปวช.1/1',
        department: { id: 'd', name: 'การบัญชี' },
        present: 8,
        absent: 2,
        total: 10,
        checkInDate: '2026-12-28',
        noteEntries: [{ date: '2026-12-28', note: 'ประชุมชมรม' }],
      };
      const report = {
        students: 10,
        checkIn: [
          room,
          { ...room, id: '2', name: 'ปวช.1/2', present: 0, absent: 0, total: 0, checkInDate: null, noteEntries: [] },
        ],
      };
      fetchActivity.mockResolvedValue(report);
      renderReport(<AttendanceReport period={period} isActivity />);
      await screen.findByRole('heading', { name: 'เข้าร่วม' });
      expect(fetchActivity).toHaveBeenLastCalledWith(expect.objectContaining({ activityType: 'CLUB' }));
      expect(screen.queryByRole('heading', { name: 'มาเรียน' })).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: /ประเภทกิจกรรม/ }));
      fireEvent.click(await screen.findByRole('menuitemradio', { name: 'กิจกรรมลูกเสือ' }));
      await waitFor(() =>
        expect(fetchActivity).toHaveBeenLastCalledWith(expect.objectContaining({ activityType: 'SCOUT' })),
      );
      fireEvent.click(await screen.findByRole('button', { name: 'ขยายทั้งหมด' }));
      expect(screen.getByText(/ประชุมชมรม/)).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'แสดงเปอร์เซ็นต์' }));
      expect(screen.getByRole('progressbar', { name: 'ปวช.1/1 เข้าร่วม' }).getAttribute('aria-valuenow')).toBe('80');
      fireEvent.click(screen.getByRole('button', { name: 'เฉพาะห้องที่ยังไม่ได้เช็กชื่อ' }));
      expect(screen.queryByText('ปวช.1/1')).toBeNull();
      expect(screen.getByText('ปวช.1/2')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /ดาวน์โหลด Excel/ }));
      expect(exportReport).toHaveBeenLastCalledWith(
        expect.objectContaining({
          activityType: 'SCOUT',
          report: { ...report, checkIn: [report.checkIn[1]] },
          scopeLabel: 'ยังไม่ได้เช็กชื่อ',
          filePrefix: 'admin_activity_checkin_' + period,
        }),
      );
      fireEvent.click(screen.getByRole('button', { name: 'รีเซ็ต' }));
      expect(screen.getAllByRole('status').map((el) => el.textContent)).toContain('2 ห้อง');
      fireEvent.change(screen.getByRole('textbox', { name: 'ค้นหาห้องหรือแผนก' }), { target: { value: 'ไม่พบข้อมูล' } });
      expect((await screen.findByRole('button', { name: /ดาวน์โหลด Excel/ })).hasAttribute('disabled')).toBe(true);
    },
  );
});

describe('admin attendance reports', () => {
  it.each(['daily', 'weekly', 'monthly'] as const)(
    'keeps the %s attendance summary and export in sync',
    async (period) => {
      const room = {
        id: '1',
        name: 'ปวช.1/1',
        department: { id: 'd', name: 'การบัญชี' },
        present: 8,
        absent: 1,
        late: 1,
        leave: 0,
        internship: 0,
        total: 10,
        checkInDate: '2026-12-28',
      };
      fetchActivity.mockResolvedValue({ students: 20, checkIn: [room, { ...room, id: '2', name: 'ปวช.1/2' }] });
      renderReport(<AttendanceReport period={period} />);
      const heading = await screen.findByRole('heading', { name: 'มาเรียน' });
      expect(heading.parentElement?.parentElement?.textContent).toContain('16');
      fireEvent.change(screen.getByRole('textbox', { name: 'ค้นหาห้องหรือแผนก' }), { target: { value: '1/1' } });
      expect(heading.parentElement?.parentElement?.textContent).toContain('8');
      expect(screen.getAllByRole('status').map((el) => el.textContent)).toContain('1 ห้อง');
      fireEvent.click(screen.getByRole('button', { name: /ดาวน์โหลด Excel/ }));
      expect(exportReport).toHaveBeenLastCalledWith(
        expect.objectContaining({
          filePrefix: 'admin_checkin_' + period,
          report: expect.objectContaining({ checkIn: [room] }),
          scopeLabel: '1/1',
          unit: period === 'daily' ? 'คน' : 'ครั้ง',
        }),
      );
      fireEvent.click(screen.getByRole('button', { name: 'รีเซ็ต' }));
      expect(screen.getAllByRole('status').map((el) => el.textContent)).toContain('2 ห้อง');
      fireEvent.click(screen.getByRole('button', { name: 'เฉพาะห้องที่ยังไม่ได้เช็กชื่อ' }));
      expect((await screen.findByRole('button', { name: /ดาวน์โหลด Excel/ })).hasAttribute('disabled')).toBe(true);
    },
  );

  it('opens and closes one level at a time from the table', async () => {
    localStorage.clear();
    const room = {
      id: '1',
      name: 'ปวช.1/1',
      department: { id: 'd', name: 'การบัญชี' },
      present: 8,
      absent: 2,
      late: 0,
      leave: 0,
      internship: 0,
      total: 10,
      checkInDate: '2026-12-28',
    };
    fetchActivity.mockResolvedValue({ students: 10, checkIn: [room] });
    renderReport(<AttendanceReport period='daily' />);
    const level = await screen.findByRole('button', { name: /^ปวช\. 1/ });
    expect(level).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(level);
    const department = await screen.findByRole('button', { name: /^การบัญชี/ });
    expect(screen.queryByText('ปวช.1/1')).toBeNull();
    fireEvent.click(department);
    expect(await screen.findByText('ปวช.1/1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^ปวช\. 1/ }));
    await waitFor(() => expect(screen.queryByText('ปวช.1/1')).toBeNull());
  });

  it.each([
    ['check-in', false],
    ['activity', true],
  ] as const)('divides by the students in each level for the %s report', async (_name, isActivity) => {
    localStorage.clear();
    const room = (id: string, name: string, present: number, absent: number) => ({
      id,
      name,
      department: { id: 'd', name: 'การบัญชี' },
      present,
      absent,
      late: 0,
      leave: 0,
      internship: 0,
      total: present + absent,
      checkInDate: '2026-12-28',
    });
    // Rooms of different sizes, so averaging the room percentages would give another number
    fetchActivity.mockResolvedValue({
      students: 35,
      checkIn: [room('1', 'ปวช.1/1', 15, 5), room('2', 'ปวช.1/2', 2, 3), room('3', 'ปวช.2/1', 10, 0)],
    });
    renderReport(<AttendanceReport period='daily' isActivity={isActivity} />);
    await screen.findByRole('button', { name: /^ปวช\. 1/ });
    fireEvent.click(screen.getByRole('button', { name: 'แสดงเปอร์เซ็นต์' }));

    const cellText = (level: RegExp, field: string) =>
      screen.getByRole('button', { name: level }).closest('[role="row"]')?.querySelector(`[data-field="${field}"] p`)
        ?.textContent;
    expect(cellText(/^ปวช\. 1/, 'present')).toBe('68%');
    expect(cellText(/^ปวช\. 1/, 'absent')).toBe('32%');
    expect(cellText(/^ปวช\. 2/, 'present')).toBe('100%');
    expect(cellText(/^ปวช\. 2/, 'absent')).toBe('0%');
  });
});
