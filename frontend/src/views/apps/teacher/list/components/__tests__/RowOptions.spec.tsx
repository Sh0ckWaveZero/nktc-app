import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Teacher } from '../../utils/teacherUtils';
import RowOptions from '../RowOptions';

vi.mock('next/link', () => ({ default: ({ children }: { children: ReactNode }) => <a href='/'>{children}</a> }));

const noop = () => {};

const buildTeacher = ({ twoFactorEnabled, passkeys }: { twoFactorEnabled: boolean; passkeys: number }): Teacher => ({
  id: 't-1',
  status: 'active',
  user: {
    id: 'u-1',
    username: 'user1',
    role: 'Teacher',
    account: { id: 'a-1', firstName: 'สมชาย', lastName: 'ใจดี' },
    authUser: { twoFactorEnabled, _count: { passkeys } },
  },
});

const openRowMenu = async (teacher: Teacher) => {
  const handleResetMfa = vi.fn();
  const handleResetPasskey = vi.fn();

  render(
    <RowOptions
      row={teacher}
      handleDelete={noop}
      handleEdit={noop}
      handleChangePassword={noop}
      handleResetMfa={handleResetMfa}
      handleResetPasskey={handleResetPasskey}
      isAdmin
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'ตัวเลือกอื่น ๆ ของสมชาย ใจดี' }));

  return { handleResetMfa, handleResetPasskey, menu: await screen.findByRole('menu') };
};

describe('RowOptions', () => {
  it('should not run a security reset that is disabled, even when its label is clicked', async () => {
    const { handleResetMfa, handleResetPasskey, menu } = await openRowMenu(
      buildTeacher({ twoFactorEnabled: false, passkeys: 0 }),
    );

    fireEvent.click(within(menu).getByText('รีเซ็ต MFA'));
    fireEvent.click(within(menu).getByText('รีเซ็ต Passkey'));

    expect(handleResetMfa).not.toHaveBeenCalled();
    expect(handleResetPasskey).not.toHaveBeenCalled();
  });

  it('should run a security reset that is enabled', async () => {
    const { handleResetMfa, menu } = await openRowMenu(buildTeacher({ twoFactorEnabled: true, passkeys: 1 }));

    fireEvent.click(within(menu).getByText('รีเซ็ต MFA'));

    expect(handleResetMfa).toHaveBeenCalledTimes(1);
    expect(handleResetMfa).toHaveBeenCalledWith(expect.objectContaining({ id: 't-1' }));
  });
});
