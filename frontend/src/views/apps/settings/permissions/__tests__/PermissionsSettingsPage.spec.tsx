import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { DEFAULT_PERMISSIONS } from '@/configs/permissions';
import PermissionsSettingsPage from '../PermissionsSettingsPage';

const { query, mutate } = vi.hoisted(() => ({
  query: { data: undefined as unknown, isError: false, isFetching: false, refetch: vi.fn() },
  mutate: vi.fn(),
}));

vi.mock('@/hooks/queries/usePermissions', () => ({
  useRolePermissions: () => query,
  useUpdateRolePermissions: () => ({ mutate, isPending: false }),
}));

const Page = () => (
  <ThemeProvider theme={appTheme}>
    <PermissionsSettingsPage />
  </ThemeProvider>
);

const button = (name: string) => screen.getByRole('button', { name });
const toggle = (name: string) => screen.getByRole('switch', { name });
const openTab = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));

describe('PermissionsSettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    query.isError = false;
    query.data = { roles: DEFAULT_PERMISSIONS, defaults: DEFAULT_PERMISSIONS };
  });

  it('saves the changes of every role together', () => {
    render(<Page />);
    expect(button('บันทึก')).toBeDisabled();

    fireEvent.click(toggle('ลบนักเรียน'));
    openTab('ผู้ดูแลระบบ');
    fireEvent.click(toggle('ดูสถิติการใช้งานระบบ'));
    openTab('นักเรียน');
    fireEvent.click(toggle('ดูความดี'));
    expect(mutate).not.toHaveBeenCalled();
    fireEvent.click(button('บันทึก'));

    expect(mutate.mock.calls[0][0]).toEqual({
      ...DEFAULT_PERMISSIONS,
      Teacher: { ...DEFAULT_PERMISSIONS.Teacher, 'students.delete': true },
      Admin: { ...DEFAULT_PERMISSIONS.Admin, 'statistics.read': false },
      Student: { ...DEFAULT_PERMISSIONS.Student, 'goodness.read': false },
    });
  });

  it('has one column per action and no switch where there is nothing to allow', () => {
    render(<Page />);
    const cells = () => within(screen.getByRole('row', { name: /^การเยี่ยมบ้าน/ })).getAllByRole('cell');
    const isSwitch = (cell: HTMLElement) => within(cell).queryByRole('switch') !== null;

    expect(cells().map(isSwitch)).toEqual([true, true, true, false, true]);
    openTab('ผู้ดูแลระบบ');
    expect(cells().map(isSwitch)).toEqual([true, false, false, false, true]);
  });

  it('drops the changes on cancel', () => {
    render(<Page />);
    fireEvent.click(toggle('ลบนักเรียน'));
    fireEvent.click(button('ยกเลิก'));

    expect(toggle('ลบนักเรียน')).not.toBeChecked();
    expect(button('บันทึก')).toBeDisabled();
  });

  it('puts back the defaults of the open role only', () => {
    const changed = {
      ...DEFAULT_PERMISSIONS,
      Teacher: { ...DEFAULT_PERMISSIONS.Teacher, 'visits.read': false },
      Student: { ...DEFAULT_PERMISSIONS.Student, 'goodness.read': false },
    };
    query.data = { roles: changed, defaults: DEFAULT_PERMISSIONS };
    render(<Page />);
    fireEvent.click(button('คืนค่าเริ่มต้นของครู'));
    fireEvent.click(button('บันทึก'));

    expect(mutate.mock.calls[0][0]).toEqual({ ...changed, Teacher: DEFAULT_PERMISSIONS.Teacher });
  });

  it('shows no switch before the saved values are known, and offers a retry when they fail to load', () => {
    query.data = undefined;
    const { rerender } = render(<Page />);
    expect(screen.queryByRole('switch')).toBeNull();

    query.isError = true;
    rerender(<Page />);
    fireEvent.click(button('ลองใหม่'));
    expect(query.refetch).toHaveBeenCalled();
  });

  it('switches to role hierarchy tree view and selects a role back to the matrix', () => {
    query.data = {
      roles: DEFAULT_PERMISSIONS,
      defaults: DEFAULT_PERMISSIONS,
      counts: { Admin: 4, Executive: 0, Teacher: 135, Student: 1694, Parent: 0 },
    };
    render(<Page />);
    fireEvent.click(screen.getByRole('button', { name: 'ผังสิทธิ์ตามบทบาท' }));
    expect(screen.getByText('ผังสิทธิ์ตามบทบาทในระบบ')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /ผู้บริหาร/ }));
    expect(screen.getByRole('heading', { name: 'ผู้บริหาร' })).toBeInTheDocument();
  });
});
