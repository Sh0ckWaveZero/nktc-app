import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import MfaSection from '../components/MfaSection';
import type { AuthenticationMethodsState } from '../hooks/useAuthenticationMethods';

const createMethods = (): AuthenticationMethodsState => ({
  session: null,
  isSessionPending: false,
  isBusy: false,
  securityPassword: '',
  setSecurityPassword: vi.fn(),
  totpCode: '',
  totpError: false,
  totpEnrollment: null,
  handleTotpCodeChange: vi.fn(),
  handleEnableMfa: vi.fn(),
  handleVerifyEnrollment: vi.fn(),
  handleDisableMfa: vi.fn(),
  handleGenerateBackupCodes: vi.fn(),
  backupCodes: [],
  isBackupCodesVisible: false,
  toggleBackupCodes: vi.fn(),
  handleDownloadBackupCodes: vi.fn(),
  handleCopyBackupCodes: vi.fn(),
  passkeyName: '',
  setPasskeyName: vi.fn(),
  passkeys: [],
  pendingDeleteId: null,
  setPendingDeleteId: vi.fn(),
  handleAddPasskey: vi.fn(),
  handleDeletePasskey: vi.fn(),
});

describe('MfaSection', () => {
  it('shows the enable MFA button and password field immediately when MFA is disabled', () => {
    render(<MfaSection isMfaEnabled={false} methods={createMethods()} />);

    expect(screen.getByRole('button', { name: 'ตั้งค่า MFA' })).toBeVisible();
    expect(screen.getByLabelText('รหัสผ่านปัจจุบัน')).toBeVisible();
    expect(screen.getByText('ยังไม่เปิดใช้งาน')).toBeVisible();
  });

  it('shows backup codes and disable MFA buttons immediately when MFA is enabled', () => {
    render(<MfaSection isMfaEnabled={true} methods={createMethods()} />);

    expect(screen.getByRole('button', { name: 'สร้างรหัสสำรองใหม่' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'ปิด MFA' })).toBeVisible();
    expect(screen.getByText('เปิดใช้งาน')).toBeVisible();
  });
});
