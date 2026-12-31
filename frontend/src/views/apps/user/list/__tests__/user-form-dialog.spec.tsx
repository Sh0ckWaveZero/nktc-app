import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ThemeComponent from '@/@core/theme/ThemeComponent';
import type { Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import UserFormDialog from '../user-form-dialog';
import type { UserDirectoryRow } from '../user-row-actions';

const createUserMutate = vi.fn();
const updateUserMutate = vi.fn();

vi.mock('@/hooks/queries/useUsers', () => ({
  useCreateUser: () => ({ mutateAsync: createUserMutate, isPending: false }),
  useUpdateUser: () => ({ mutateAsync: updateUserMutate, isPending: false }),
}));

const settings: Settings = {
  themeColor: 'primary',
  mode: 'light',
  modePreference: 'light',
  colorPreset: 'blue',
  cornerRadius: 'medium',
  direction: 'ltr',
  appBarBlur: false,
  navCollapsed: false,
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: DEFAULT_FONT_SCALE,
  fontFamily: 'system',
  skin: 'default',
};

const defaultEditingUser: UserDirectoryRow = {
  id: 'u-1',
  username: '66201010009',
  role: 'Student',
  status: 'active',
  email: null,
  account: { title: 'นาย', firstName: 'จักรกฤษ', lastName: 'โพธิ์วิเศษ' },
};

const renderDialog = (editingUser: UserDirectoryRow | null = defaultEditingUser, onClose = vi.fn()) => {
  const queryClient = new QueryClient();
  return {
    onClose,
    ...render(<UserFormDialog open editingUser={editingUser} onClose={onClose} />, {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          <ThemeComponent settings={settings}>{children}</ThemeComponent>
        </QueryClientProvider>
      ),
    }),
  };
};

describe('UserFormDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createUserMutate.mockResolvedValue({});
    updateUserMutate.mockResolvedValue({});
  });

  it('renders a red required asterisk on role inside ThemeComponent dialog', () => {
    renderDialog();

    const label = document.querySelector('label[for="user-form-role"]') ?? document.querySelector('#user-form-role-label');
    expect(label).not.toBeNull();
    const asterisk = label?.querySelector('.MuiInputLabel-asterisk, .MuiFormLabel-asterisk');
    expect(asterisk).not.toBeNull();
    expect(asterisk).toHaveClass('MuiInputLabel-asterisk');
    expect(asterisk).toHaveStyle({ color: appTheme.palette.error.main });
  });

  it('renders grouped sections in create mode and submits valid payload', async () => {
    const onClose = vi.fn();
    renderDialog(null, onClose);

    expect(screen.getByRole('dialog', { name: 'เพิ่มผู้ใช้งาน' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ข้อมูลบัญชีเข้าสู่ระบบ' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ข้อมูลส่วนบุคคล' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'สร้างผู้ใช้งาน' })).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/^ชื่อผู้ใช้งาน/), { target: { value: 'admin02' } });
    fireEvent.change(screen.getByLabelText(/^รหัสผ่านเริ่มต้น/), { target: { value: 'StrongPass123!' } });
    fireEvent.change(screen.getByLabelText('ชื่อ'), { target: { value: 'สมชาย' } });
    fireEvent.change(screen.getByLabelText('นามสกุล'), { target: { value: 'ใจดี' } });

    const submitButton = screen.getByRole('button', { name: 'สร้างผู้ใช้งาน' });
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createUserMutate).toHaveBeenCalledWith({
        username: 'admin02',
        password: 'StrongPass123!',
        role: 'User',
        email: null,
        title: null,
        firstName: 'สมชาย',
        lastName: 'ใจดี',
      });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('blocks backdrop click and Escape, and closes only via X or Cancel button', () => {
    const { onClose } = renderDialog();
    const dialog = screen.getByRole('dialog');

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    const backdrop = document.querySelector('.MuiBackdrop-root');
    if (backdrop) fireEvent.click(backdrop);
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'ยกเลิก' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'ปิด' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
