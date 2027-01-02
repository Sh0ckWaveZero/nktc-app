import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';

import { getLoginDays } from '../login-days';
import { useTeacherLoginDialog } from '../use-teacher-login-dialog';

const { state, query } = vi.hoisted(() => ({
  state: { mayRead: true, year: undefined as number | undefined },
  query: { data: undefined as unknown, isError: false, isFetching: false, refetch: vi.fn() },
}));

vi.mock('@/hooks/useMay', () => ({ useMay: () => state.mayRead }));
vi.mock('@/hooks/queries/useTeachers', () => ({
  useTeacherLoginHistory: (_id: string, year?: number) => {
    state.year = year;
    return query;
  },
}));

const Harness = () => {
  const { openLogins, loginDialog } = useTeacherLoginDialog();
  return (
    <>
      <button type='button' disabled={!openLogins} onClick={() => openLogins?.({ id: 't1', name: 'ครูสมชาย ใจดี' })}>
        เปิด
      </button>
      {loginDialog}
    </>
  );
};

const openDialog = () => {
  render(
    <ThemeProvider theme={appTheme}>
      <Harness />
    </ThemeProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'เปิด' }));
};

describe('getLoginDays', () => {
  it('gives a busier day a higher level', () => {
    const date = '2026-12-29';
    const levelOf = (actionCount: number) =>
      getLoginDays({ from: date, to: date, years: [], days: [{ date, logins: [], actionCount, failedCount: 0 }] })[0]
        .level;

    expect([0, 1, 2, 3, 5, 6, 9, 10, 80].map(levelOf)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });
});

describe('teacher login history', () => {
  beforeEach(() => {
    state.mayRead = true;
    query.isError = false;
    query.data = {
      from: '2026-12-26',
      to: '2026-12-29',
      years: [2026, 2025],
      days: [
        {
          date: '2026-12-26',
          logins: ['2026-12-26T01:05:00.000Z', '2026-12-26T06:30:00.000Z'],
          actionCount: 5,
          failedCount: 0,
        },
        { date: '2026-12-28', logins: [], actionCount: 0, failedCount: 2 },
        { date: '2026-12-29', logins: ['2026-12-29T01:00:00.000Z'], actionCount: 0, failedCount: 1 },
      ],
    };
  });

  it('shows the full selected year but only counts elapsed days', () => {
    query.data = { from: '2027-01-01', to: '2027-01-02', years: [2027], days: [] };
    openDialog();

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'ช่วงเวลา' }));
    fireEvent.click(screen.getByRole('option', { name: 'ปี 2570' }));
    const grid = screen.getByRole('group');
    expect(grid.children).toHaveLength(365);
    expect(grid.querySelectorAll('button')).toHaveLength(2);
    expect(screen.getByText('ธ.ค.')).toBeInTheDocument();
    expect(grid).toHaveStyle({ gridTemplateColumns: 'repeat(53, 16px)', gridTemplateRows: 'repeat(7, 16px)' });
    expect(grid.firstElementChild).toHaveStyle({ gridRowStart: '6' });
    expect(screen.getByText('ใช้งาน 0 จาก 2 วัน')).toBeVisible();
  });

  it('has one square per day, with the times of that day in Thai time', () => {
    openDialog();

    expect(screen.getByRole('group').children).toHaveLength(4);
    expect(screen.getByText('ใช้งาน 2 จาก 4 วัน')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /26 ธันวาคม 2569 เข้าใช้ 2 ครั้ง เวลา 08:05(?: น\.)?, 13:30(?: น\.)? ทำรายการ 5 ครั้ง/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '27 ธันวาคม 2569 ไม่มีบันทึก' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '28 ธันวาคม 2569 เข้าไม่สำเร็จ 2 ครั้ง' })).toBeInTheDocument();
  });

  it('moves between days with the arrow keys', () => {
    openDialog();
    fireEvent.keyDown(screen.getByRole('group'), { key: 'ArrowUp' });

    expect(document.activeElement).toHaveAttribute('id', 'teacher-login-day-2026-12-28');
    expect(screen.getByText('28 ธันวาคม 2569 เข้าไม่สำเร็จ 2 ครั้ง')).toBeInTheDocument();
  });

  it('looks back at a chosen year', () => {
    openDialog();
    expect(state.year).toBeUndefined();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'ช่วงเวลา' }));
    fireEvent.click(screen.getByRole('option', { name: 'ปี 2568' }));

    expect(state.year).toBe(2025);
  });

  it('offers a retry when the history fails to load', () => {
    query.data = undefined;
    query.isError = true;
    openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'ลองใหม่' }));

    expect(query.refetch).toHaveBeenCalled();
  });

  it('cannot be opened without the permission to see the history of others', () => {
    state.mayRead = false;
    openDialog();

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
