import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import UserRowActions, { type UserDirectoryRow } from '../user-row-actions';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const renderActions = (row: UserDirectoryRow, role: 'Admin' | 'Teacher' = 'Admin') => {
  const onResetPassword = vi.fn();
  const onResetMfa = vi.fn();
  const onResetPasskey = vi.fn();

  render(
    <ThemeProvider theme={createTheme()}>
      <AbilityContext value={buildAbilityFor(role, 'all')}>
        <UserRowActions
          row={row}
          displayName='คมกฤต มนัสไทยสงค์'
          onResetPassword={onResetPassword}
          onResetMfa={onResetMfa}
          onResetPasskey={onResetPasskey}
        />
      </AbilityContext>
    </ThemeProvider>,
  );

  return { onResetPassword, onResetMfa, onResetPasskey };
};

describe('UserRowActions', () => {
  it('shows view, reset password, and disabled MFA/passkey items when not configured', async () => {
    const row: UserDirectoryRow = {
      id: 'u-1',
      username: '08301010042',
      role: 'Student',
      account: { firstName: 'คมกฤต', lastName: 'มนัสไทยสงค์' },
      authUser: { twoFactorEnabled: false, _count: { passkeys: 0 } },
    };
    const { onResetPassword } = renderActions(row);

    fireEvent.click(screen.getByRole('button', { name: 'ตัวเลือกของคมกฤต มนัสไทยสงค์' }));
    const menu = await screen.findByRole('menu');

    expect(within(menu).getByRole('menuitem', { name: 'ดูข้อมูล' })).toHaveAttribute(
      'href',
      '/apps/user/view/u-1?from=users',
    );
    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต MFA ผู้ใช้รายนี้ยังไม่ได้เปิดใช้งาน MFA' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต Passkey ผู้ใช้รายนี้ยังไม่มี Passkey' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'รีเซ็ตรหัสผ่าน' }));
    expect(onResetPassword).toHaveBeenCalledWith(row);
  });

  it('enables MFA and passkey resets when configured', async () => {
    const row: UserDirectoryRow = {
      id: 'u-2',
      username: 'admin01',
      role: 'Admin',
      account: null,
      authUser: { twoFactorEnabled: true, _count: { passkeys: 2 } },
    };
    const { onResetMfa, onResetPasskey } = renderActions(row);

    fireEvent.click(screen.getByRole('button', { name: 'ตัวเลือกของคมกฤต มนัสไทยสงค์' }));
    const menu = await screen.findByRole('menu');

    const mfaItem = within(menu).getByRole('menuitem', { name: 'รีเซ็ต MFA' });
    expect(mfaItem).not.toHaveAttribute('aria-disabled');
    fireEvent.click(mfaItem);
    expect(onResetMfa).toHaveBeenCalledWith(row);

    fireEvent.click(screen.getByRole('button', { name: 'ตัวเลือกของคมกฤต มนัสไทยสงค์' }));
    const reopenedMenu = await screen.findByRole('menu');
    const passkeyItem = within(reopenedMenu).getByRole('menuitem', { name: 'รีเซ็ต Passkey' });
    expect(passkeyItem).not.toHaveAttribute('aria-disabled');
    fireEvent.click(passkeyItem);
    expect(onResetPasskey).toHaveBeenCalledWith(row);
  });
});
