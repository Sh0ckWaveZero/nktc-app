import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Teacher } from '../../utils/teacherUtils';
import RowOptions from '../RowOptions';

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

const renderRowOptions = (teacher: Teacher) => {
  const handlers = {
    handleChangePassword: vi.fn(),
    handleDelete: vi.fn(),
    handleEdit: vi.fn(),
    handleResetMfa: vi.fn(),
    handleResetPasskey: vi.fn(),
  };

  render(<RowOptions row={teacher} isAdmin {...handlers} />);
  const button = screen.getByRole('button', { name: 'ตัวเลือกอื่น ๆ ของสมชาย ใจดี' });

  return { ...handlers, button };
};

const openRowMenu = async (teacher: Teacher) => {
  const rendered = renderRowOptions(teacher);
  fireEvent.click(rendered.button);

  return { ...rendered, menu: await screen.findByRole('menu') };
};

// เมนูต้องหายจาก DOM จริง ไม่ใช่แค่เลิก expand จึงรอให้ transition ปิดของ MUI จบด้วย
const expectMenuClosed = async (button: HTMLElement) => {
  expect(button).toHaveAttribute('aria-expanded', 'false');
  await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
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

  it.each([
    ['เปลี่ยนรหัสผ่าน', 'handleChangePassword'],
    ['รีเซ็ต MFA', 'handleResetMfa'],
    ['รีเซ็ต Passkey', 'handleResetPasskey'],
    ['ลบ', 'handleDelete'],
  ] as const)('should close the menu after choosing "%s" through %s', async (label, handlerName) => {
    const { button, menu, ...handlers } = await openRowMenu(buildTeacher({ twoFactorEnabled: true, passkeys: 1 }));

    fireEvent.click(within(menu).getByRole('menuitem', { name: label }));

    expect(handlers[handlerName]).toHaveBeenCalledTimes(1);
    expect(handlers[handlerName]).toHaveBeenCalledWith(expect.objectContaining({ id: 't-1' }));
    await expectMenuClosed(button);
  });

  it('should not repeat the desktop row buttons in the menu', async () => {
    const { menu } = await openRowMenu(buildTeacher({ twoFactorEnabled: false, passkeys: 0 }));

    expect(within(menu).queryByRole('menuitem', { name: 'ดู' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'แก้ไข' })).toBeNull();
  });
});
