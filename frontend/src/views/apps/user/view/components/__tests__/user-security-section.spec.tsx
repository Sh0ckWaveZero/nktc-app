import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import UserSecuritySection from '../UserSecuritySection';

const mockPermissions = vi.hoisted(() => ({
  read: true,
  update: true,
}));
const mockMutateResetPassword = vi.hoisted(() => vi.fn());
const mockSecurityData = vi.hoisted(() => ({
  twoFactorEnabled: false,
  twoFactorCount: 0,
  passkeyCount: 0,
  activeSessionCount: 1,
}));

vi.mock('@/hooks/useMay', () => ({
  useMay: (permission: string) => {
    if (permission === 'accounts.read') return mockPermissions.read;
    if (permission === 'accounts.update') return mockPermissions.update;
    return false;
  },
}));

vi.mock('@/hooks/queries', () => ({
  useUserSecurityStatus: () => ({
    data: { data: mockSecurityData },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useResetPasswordForAdmin: () => ({
    mutateAsync: mockMutateResetPassword,
    isPending: false,
  }),
  useResetMfaForAdmin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useResetPasskeyForAdmin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

vi.mock('react-toastify', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const renderSection = (username = '08301010042') =>
  render(
    <ThemeProvider theme={createTheme()}>
      <UserSecuritySection userId='user-1' username={username} />
    </ThemeProvider>,
  );

describe('UserSecuritySection', () => {
  beforeEach(() => {
    mockPermissions.read = true;
    mockPermissions.update = true;
    mockMutateResetPassword.mockReset();
    mockMutateResetPassword.mockResolvedValue({ message: 'password_update_success', revokedSessions: 1 });
    mockSecurityData.twoFactorEnabled = false;
    mockSecurityData.twoFactorCount = 0;
    mockSecurityData.passkeyCount = 0;
  });

  it('shows password, MFA, and passkey rows with proper disabled states', () => {
    renderSection();

    expect(screen.getByText('ความปลอดภัยและการเข้าสู่ระบบ')).toBeInTheDocument();
    expect(screen.getByText('รหัสผ่าน')).toBeInTheDocument();
    expect(screen.getByText('การยืนยันตัวตนสองขั้นตอน (MFA)')).toBeInTheDocument();
    expect(screen.getByText('Passkey')).toBeInTheDocument();
    expect(screen.getByText('ยังไม่ได้ตั้งค่า')).toBeInTheDocument();
    expect(screen.getByText('ยังไม่ได้ลงทะเบียน')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'รีเซ็ตรหัสผ่าน' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'รีเซ็ต MFA' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'รีเซ็ต Passkey' })).toBeDisabled();
  });

  it('validates and submits the reset password dialog', async () => {
    renderSection('student01');

    fireEvent.click(screen.getByRole('button', { name: 'รีเซ็ตรหัสผ่าน' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('ตั้งรหัสผ่านใหม่สำหรับบัญชี student01')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^รหัสผ่านใหม่/), { target: { value: 'NewPass123!' } });
    fireEvent.change(screen.getByLabelText(/^ยืนยันรหัสผ่านใหม่/), { target: { value: 'Mismatch123!' } });

    expect(await screen.findByText('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'บันทึกรหัสผ่านใหม่' })).toBeDisabled();
    expect(mockMutateResetPassword).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^ยืนยันรหัสผ่านใหม่/), { target: { value: 'NewPass123!' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'บันทึกรหัสผ่านใหม่' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'บันทึกรหัสผ่านใหม่' }));

    await waitFor(() => {
      expect(mockMutateResetPassword).toHaveBeenCalledWith({
        id: 'user-1',
        newPassword: 'NewPass123!',
        confirmPassword: 'NewPass123!',
      });
    });
  });

  it('hides reset buttons and explains permissions when accounts.update is missing', () => {
    mockPermissions.update = false;
    renderSection();

    expect(screen.queryByRole('button', { name: 'รีเซ็ตรหัสผ่าน' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'รีเซ็ต MFA' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'รีเซ็ต Passkey' })).not.toBeInTheDocument();
    expect(screen.getByText('เฉพาะผู้ที่มีสิทธิ์แก้ไขบัญชีผู้ใช้จึงรีเซ็ตรหัสผ่าน MFA และ Passkey ได้')).toBeInTheDocument();
  });
});
