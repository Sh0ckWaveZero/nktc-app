import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import { DEFAULT_PERMISSIONS, type Permissions } from '@/configs/permissions';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import type { StudentListRow } from '../../types';
import StudentRowActions from '../StudentRowActions';

// Link ของ Next ทำ client-side routing แทนการโหลดหน้าใหม่ mock จึงส่งต่อ props ทุกตัว (id, href, onClick) แล้วกัน default ให้เหมือนของจริง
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

const ROW_ID = 'st-1';

const buildRow = ({
  twoFactorEnabled,
  passkeys,
  studentStatus = 'active',
}: {
  twoFactorEnabled: boolean;
  passkeys: number;
  studentStatus?: string;
}): StudentListRow => ({
  id: ROW_ID,
  studentStatus,
  user: {
    account: { title: 'นาย', firstName: 'สมชาย', lastName: 'ใจดี' },
    authUser: { twoFactorEnabled, _count: { passkeys } },
  },
});

const renderActions = (row: StudentListRow, isAdmin = true, permissions?: Permissions) => {
  const handlers = {
    onResetMfa: vi.fn(),
    onResetPasskey: vi.fn(),
    onPromote: vi.fn(),
    onGraduate: vi.fn(),
    onDelete: vi.fn(),
  };

  render(
    <AbilityContext value={buildAbilityFor(isAdmin ? 'Admin' : 'Teacher', 'all', permissions)}>
      <StudentRowActions row={row} currentClassroomId='c1' {...handlers} />
    </AbilityContext>,
  );
  const menuButton = screen.getByRole('button', { name: 'ตัวเลือกของนายสมชาย ใจดี' });

  return { handlers, menuButton };
};

const openRowMenu = async (row: StudentListRow, isAdmin = true, permissions?: Permissions) => {
  const rendered = renderActions(row, isAdmin, permissions);
  fireEvent.click(rendered.menuButton);

  return { ...rendered, menu: await screen.findByRole('menu') };
};

// เมนูต้องหายจาก DOM จริง ไม่ใช่แค่เลิก expand จึงรอให้ transition ปิดของ MUI จบด้วย
const expectMenuClosed = async (menuButton: HTMLElement) => {
  expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
};

// ul[role="menu"] รับได้เฉพาะ menuitem หรือตัวคั่นที่ไม่มีบทบาท (role="presentation") เป็นลูก
const expectMenuChildrenAreItemsOrPresentational = (menu: HTMLElement) => {
  const children = [...menu.children];

  expect(children.length).toBeGreaterThan(0);
  expect(
    children.every(
      (child) => child.getAttribute('role') === 'menuitem' || child.getAttribute('role') === 'presentation',
    ),
  ).toBe(true);
  // เส้นคั่นต้องเป็น li ไม่ใช่ hr ตรง ๆ
  expect(menu.querySelector('hr')).toBeNull();
};

describe('StudentRowActions', () => {
  it('opens every action from one button and links ดูข้อมูล and แก้ไข to their pages', async () => {
    const { menu, menuButton } = await openRowMenu(buildRow({ twoFactorEnabled: true, passkeys: 1 }));
    const view = within(menu).getByRole('menuitem', { name: 'ดูข้อมูล' });
    const edit = within(menu).getByRole('menuitem', { name: 'แก้ไข' });

    expect(menuButton).toHaveAttribute('id', `student-row-options-${ROW_ID}`);
    expect(view).toHaveAttribute('id', `view-student-${ROW_ID}`);
    expect(view).toHaveAttribute('href', `/apps/student/view/${ROW_ID}`);
    expect(edit).toHaveAttribute('id', `edit-student-${ROW_ID}`);
    expect(edit).toHaveAttribute('href', `/apps/student/edit/${ROW_ID}?classroom=c1`);
  });

  it('names the menu button with the student full name and marks it as a menu opener', () => {
    renderActions(buildRow({ twoFactorEnabled: false, passkeys: 0 }));

    const button = screen.getByRole('button', { name: 'ตัวเลือกของนายสมชาย ใจดี' });
    expect(button).toHaveAttribute('aria-haspopup', 'menu');
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('points aria-controls of the menu button at the menu that opens', async () => {
    const { menuButton } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }));

    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(menuButton).toHaveAttribute('aria-controls', `student-row-menu-${ROW_ID}`);
    expect(screen.getByRole('menu')).toHaveAttribute('id', `student-row-menu-${ROW_ID}`);
    expect(document.getElementById(`student-row-menu-${ROW_ID}`)).toBe(screen.getByRole('menu'));
  });

  it('hides the security resets and delete from a non-admin but keeps the study options', async () => {
    const { menu } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }), false);

    expect(within(menu).getByRole('menuitem', { name: 'จบการศึกษา' })).toBeInTheDocument();
    expect(within(menu).queryByText('เลื่อนชั้น')).not.toBeInTheDocument();
    expect(within(menu).queryByText('ลบข้อมูล')).not.toBeInTheDocument();
    expect(within(menu).queryByText('รีเซ็ต MFA')).not.toBeInTheDocument();
    expect(within(menu).queryByText('รีเซ็ต Passkey')).not.toBeInTheDocument();
    // ไม่มีกลุ่มความปลอดภัยและลบข้อมูล เหลือเส้นคั่นหลังดู/แก้ไข
    expect([...menu.children].filter((child) => child.getAttribute('role') === 'presentation')).toHaveLength(1);
    expectMenuChildrenAreItemsOrPresentational(menu);
  });

  it('follows the permissions an admin set for teachers', async () => {
    const { menu } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }), false, {
      ...DEFAULT_PERMISSIONS.Teacher,
      'students.update': false,
      'students.delete': true,
    });

    expect(within(menu).queryByText('แก้ไข')).not.toBeInTheDocument();
    expect(within(menu).queryByText('จบการศึกษา')).not.toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'ลบข้อมูล' })).toBeInTheDocument();
    expectMenuChildrenAreItemsOrPresentational(menu);
  });

  it('keeps menu items and presentational dividers as the only children of the menu', async () => {
    const { menu } = await openRowMenu(buildRow({ twoFactorEnabled: true, passkeys: 1 }));

    // admin เห็นเส้นคั่น 3 เส้น: หลังดู/แก้ไข ก่อนรีเซ็ตความปลอดภัย และก่อนลบข้อมูล
    expect([...menu.children].filter((child) => child.getAttribute('role') === 'presentation')).toHaveLength(3);
    expectMenuChildrenAreItemsOrPresentational(menu);
  });

  it('runs a study action that is enabled and closes the menu', async () => {
    const { handlers, menu, menuButton } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }));

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'เลื่อนชั้น' }));

    expect(handlers.onPromote).toHaveBeenCalledTimes(1);
    expect(handlers.onPromote).toHaveBeenCalledWith(expect.objectContaining({ id: ROW_ID }));
    await expectMenuClosed(menuButton);
  });

  it('graduates the student through the enabled จบการศึกษา option and closes the menu', async () => {
    const { handlers, menu, menuButton } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }));

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'จบการศึกษา' }));

    expect(handlers.onGraduate).toHaveBeenCalledTimes(1);
    expect(handlers.onGraduate).toHaveBeenCalledWith(expect.objectContaining({ id: ROW_ID }));
    await expectMenuClosed(menuButton);
  });

  it('does not run a disabled study action and exposes the reason', async () => {
    const { handlers, menu } = await openRowMenu(
      buildRow({ twoFactorEnabled: false, passkeys: 0, studentStatus: 'graduated' }),
    );

    fireEvent.click(within(menu).getByText('เลื่อนชั้น'));

    expect(handlers.onPromote).not.toHaveBeenCalled();
    expect(screen.getByText('นักเรียนจบการศึกษาแล้ว')).toBeInTheDocument();
  });

  it('runs a security reset that is enabled', async () => {
    const { handlers, menu } = await openRowMenu(buildRow({ twoFactorEnabled: true, passkeys: 1 }));

    fireEvent.click(within(menu).getByText('รีเซ็ต MFA'));

    expect(handlers.onResetMfa).toHaveBeenCalledTimes(1);
    expect(handlers.onResetMfa).toHaveBeenCalledWith(expect.objectContaining({ id: ROW_ID }));
  });

  it('runs a Passkey reset when the student has a Passkey', async () => {
    const { handlers, menu } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 1 }));

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'รีเซ็ต Passkey' }));

    expect(handlers.onResetPasskey).toHaveBeenCalledTimes(1);
    expect(handlers.onResetPasskey).toHaveBeenCalledWith(expect.objectContaining({ id: ROW_ID }));
  });

  it('does not run a disabled security reset', async () => {
    const { handlers, menu } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }));

    fireEvent.click(within(menu).getByText('รีเซ็ต MFA'));
    fireEvent.click(within(menu).getByText('รีเซ็ต Passkey'));

    expect(handlers.onResetMfa).not.toHaveBeenCalled();
    expect(handlers.onResetPasskey).not.toHaveBeenCalled();
  });

  it('tells screen readers why each security reset is disabled', async () => {
    const { menu } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }));

    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต MFA ผู้ใช้ยังไม่ได้เปิด MFA' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต Passkey ผู้ใช้ยังไม่มี Passkey' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByText('ผู้ใช้ยังไม่ได้เปิด MFA')).toBeInTheDocument();
    expect(screen.getByText('ผู้ใช้ยังไม่มี Passkey')).toBeInTheDocument();
  });

  it('deletes through the menu and closes it', async () => {
    const { handlers, menu, menuButton } = await openRowMenu(buildRow({ twoFactorEnabled: false, passkeys: 0 }));

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'ลบข้อมูล' }));

    expect(handlers.onDelete).toHaveBeenCalledTimes(1);
    expect(handlers.onDelete).toHaveBeenCalledWith(expect.objectContaining({ id: ROW_ID }));
    await expectMenuClosed(menuButton);
  });
});
