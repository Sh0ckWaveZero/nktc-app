import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';

import TeacherActivityTable from '../components/TeacherActivityTable';

const state = vi.hoisted(() => ({ mayRead: true }));

vi.mock('@/hooks/useMay', () => ({ useMay: () => state.mayRead }));
vi.mock('@/hooks/queries/useTeachers', () => ({
  useTeacherLoginHistory: () => ({ data: undefined, isError: false, isFetching: true, refetch: vi.fn() }),
}));

const teacher = {
  teacherDbId: 't1',
  teacherId: 'nk134',
  teacherName: 'ครูสมชาย ใจดี',
  department: 'แผนกวิชาการตลาด',
  program: null,
  checkInCount: 14,
  lastCheckInDate: null,
  isActive: true,
};

const renderTable = () =>
  render(
    <ThemeProvider theme={appTheme}>
      <div style={{ width: 1200, height: 600 }}>
        <TeacherActivityTable teachers={[teacher]} status={[]} onStatusChange={vi.fn()} />
      </div>
    </ThemeProvider>,
  );

describe('TeacherActivityTable', () => {
  beforeEach(() => {
    state.mayRead = true;
  });

  it('opens the usage history from the number of check-ins', () => {
    renderTable();
    fireEvent.click(screen.getByRole('button', { name: '14 ครั้ง ดูประวัติการใช้งานของครูสมชาย ใจดี' }));

    expect(screen.getByRole('dialog', { name: 'ประวัติการใช้งาน' })).toHaveTextContent('ครูสมชาย ใจดี');
  });

  it('shows a plain number to a role that may not see the history of others', () => {
    state.mayRead = false;
    renderTable();

    expect(screen.queryByRole('button', { name: /ดูประวัติการใช้งาน/ })).toBeNull();
    expect(screen.getByText('14')).toBeInTheDocument();
  });
});
