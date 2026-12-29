import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import type { Teacher } from '../../utils/teacherUtils';
import TeacherRowActions from '../TeacherRowActions';

// Link ของ Next ทำ client-side routing แทนการโหลดหน้าใหม่ mock จึงส่งต่อ props ทุกตัว (role, id, onClick) แล้วกัน default ให้เหมือนของจริง ไม่งั้น happy-dom จะพาไปโหลด URL จริง
vi.mock('next/link', () => ({
  default: ({ children, href = '/', onClick, ...rest }: ComponentProps<'a'>) => (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));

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

const renderRowActions = (teacher: Teacher, isAdmin = true) => {
  const handlers = {
    handleChangePassword: vi.fn(),
    handleDelete: vi.fn(),
    handleEdit: vi.fn(),
    handleResetMfa: vi.fn(),
    handleResetPasskey: vi.fn(),
  };

  render(
    <AbilityContext value={buildAbilityFor(isAdmin ? 'Admin' : 'Teacher', 'all')}>
      <TeacherRowActions row={teacher} {...handlers} />
    </AbilityContext>,
  );

  return { ...handlers };
};

const openRowMenu = async (teacher: Teacher, isAdmin = true) => {
  const rendered = renderRowActions(teacher, isAdmin);
  const button = screen.getByRole('button', { name: 'ตัวเลือกของสมชาย ใจดี' });
  fireEvent.click(button);

  return { ...rendered, button, menu: await screen.findByRole('menu') };
};

// เมนูต้องหายจาก DOM จริง ไม่ใช่แค่เลิก expand จึงรอให้ transition ปิดของ MUI จบด้วย
const expectMenuClosed = async (button: HTMLElement) => {
  expect(button).toHaveAttribute('aria-expanded', 'false');
  await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
};

describe('TeacherRowActions', () => {
  it('should link "ดูข้อมูล" to the user page', async () => {
    const { menu } = await openRowMenu(buildTeacher({ twoFactorEnabled: false, passkeys: 0 }));

    expect(within(menu).getByRole('menuitem', { name: 'ดูข้อมูล' })).toHaveAttribute('href', '/apps/user/view/t-1');
  });

  it('should run the edit handler with the row when "แก้ไข" is chosen', async () => {
    const { handleEdit, menu } = await openRowMenu(buildTeacher({ twoFactorEnabled: false, passkeys: 0 }));

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'แก้ไข' }));

    expect(handleEdit).toHaveBeenCalledTimes(1);
    expect(handleEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 't-1' }));
  });

  it('should list the security resets for an admin', async () => {
    const { menu } = await openRowMenu(buildTeacher({ twoFactorEnabled: true, passkeys: 1 }));

    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต MFA' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต Passkey' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'เปลี่ยนรหัสผ่าน' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'ลบ' })).toBeInTheDocument();
  });

  it('should hide the security resets from a non-admin', async () => {
    const { menu } = await openRowMenu(buildTeacher({ twoFactorEnabled: true, passkeys: 1 }), false);

    expect(within(menu).queryByRole('menuitem', { name: 'รีเซ็ต MFA' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'รีเซ็ต Passkey' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'ลบ' })).toBeNull();
  });

  it('should close the menu after choosing an item and run only that handler', async () => {
    const { button, menu, handleDelete, handleEdit, handleChangePassword } = await openRowMenu(
      buildTeacher({ twoFactorEnabled: true, passkeys: 1 }),
    );

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'ลบ' }));

    expect(handleDelete).toHaveBeenCalledTimes(1);
    expect(handleDelete).toHaveBeenCalledWith(expect.objectContaining({ id: 't-1' }));
    expect(handleEdit).not.toHaveBeenCalled();
    expect(handleChangePassword).not.toHaveBeenCalled();
    await expectMenuClosed(button);
  });

  it('should keep a disabled security reset unclickable without closing the menu', async () => {
    const { menu, handleResetMfa, handleResetPasskey } = await openRowMenu(
      buildTeacher({ twoFactorEnabled: false, passkeys: 0 }),
    );

    fireEvent.click(within(menu).getByText('รีเซ็ต MFA'));
    fireEvent.click(within(menu).getByText('รีเซ็ต Passkey'));

    expect(handleResetMfa).not.toHaveBeenCalled();
    expect(handleResetPasskey).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });
});
