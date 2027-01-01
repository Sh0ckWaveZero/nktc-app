import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import PasswordChangeGate from '../password-change-gate';

const state = vi.hoisted(() => ({
  user: { mustChangePassword: true },
  logout: vi.fn(),
  mutate: vi.fn(),
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => state }));
vi.mock('@/hooks/queries/useUser', () => ({ useChangePassword: () => ({ mutate: state.mutate, isPending: false }) }));
vi.mock('@/libs/better-auth/client', () => ({ authClient: { signOut: vi.fn() } }));

const mount = () => render(<PasswordChangeGate>protected page</PasswordChangeGate>);

beforeEach(() => {
  vi.clearAllMocks();
  state.user.mustChangePassword = true;
});

it('blocks navigation, backdrop and escape dismissal, including after remount, but permits logout', () => {
  const { unmount } = mount();
  const dialog = screen.getByRole('dialog', { name: 'เปลี่ยนรหัสผ่าน' });
  fireEvent.keyDown(dialog, { key: 'Escape' });
  fireEvent.mouseDown(dialog.parentElement!);
  fireEvent.click(dialog.parentElement!);
  expect(dialog).toBeVisible();
  expect(screen.queryByText('protected page')).toBeNull();
  unmount();
  mount();
  fireEvent.click(screen.getByRole('button', { name: 'ออกจากระบบ' }));
  expect(state.logout).toHaveBeenCalledOnce();
});

it('rejects repeated passwords and keeps the dialog open on a failed submission', async () => {
  mount();
  const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const current = window.crypto.randomUUID();
  const next = window.crypto.randomUUID();
  fill('รหัสผ่านปัจจุบัน', current);
  fill('รหัสผ่านใหม่', current);
  fill('ยืนยันรหัสผ่านใหม่', current);
  const submit = screen.getByRole('button', { name: 'เปลี่ยนรหัสผ่าน' });
  await waitFor(() => expect(submit).toBeEnabled());
  fireEvent.click(submit);
  expect(await screen.findByText('รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม')).toBeVisible();
  expect(state.mutate).not.toHaveBeenCalled();
  fill('รหัสผ่านใหม่', next);
  fill('ยืนยันรหัสผ่านใหม่', next);
  await waitFor(() => expect(submit).toBeEnabled());
  state.mutate.mockImplementationOnce((_, options) => options.onError(new Error()));
  fireEvent.click(submit);
  expect(await screen.findByText(/เปลี่ยนรหัสผ่านไม่สำเร็จ/)).toBeVisible();
  expect(screen.queryByText('protected page')).toBeNull();
});

it('shows the requested page for unrestricted accounts', () => {
  state.user.mustChangePassword = false;
  mount();
  expect(screen.getByText('protected page')).toBeVisible();
  expect(screen.queryByRole('dialog')).toBeNull();
});
