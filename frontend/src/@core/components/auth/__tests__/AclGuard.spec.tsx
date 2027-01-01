import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AclGuard from '@/@core/components/auth/AclGuard';
import { DEFAULT_PERMISSIONS, type Permissions } from '@/configs/permissions';
import { useMay } from '@/hooks/useMay';

const state = vi.hoisted(() => ({ permissions: undefined as unknown, isLoading: true }));

vi.mock('next/navigation', () => ({ usePathname: () => '/apps/student/list' }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { role: 'Teacher' } }) }));
vi.mock('@/hooks/queries/usePermissions', () => ({
  useCurrentPermissions: () => state.permissions,
  useIsLoadingPermissions: () => state.isLoading,
}));
vi.mock('@/views/pages/misc/401', () => ({ default: () => <p>401</p> }));
vi.mock('@/@core/layouts/BlankLayout', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));

const seen: boolean[] = [];
const Page = () => {
  seen.push(useMay('goodness.read'));
  return <p>page</p>;
};
const guard = () => (
  <AclGuard aclAbilities={{ action: 'read', subject: 'student-page' }} guestGuard={false}>
    <Page />
  </AclGuard>
);
const teacher = (changes: Partial<Permissions>): Permissions => ({ ...DEFAULT_PERMISSIONS.Teacher, ...changes });

describe('AclGuard', () => {
  beforeEach(() => {
    seen.length = 0;
    Object.assign(state, { permissions: undefined, isLoading: true });
  });

  it('does not render the page with default permissions while the real ones load', () => {
    const { rerender } = render(guard());
    expect(screen.getByRole('status', { name: 'กำลังโหลดหน้า' })).toBeInTheDocument();
    expect(seen).toEqual([]);

    Object.assign(state, { permissions: teacher({ 'goodness.read': false }), isLoading: false });
    rerender(guard());
    expect(screen.getByText('page')).toBeInTheDocument();
    expect(seen).not.toContain(true);
  });

  it('uses the defaults of the role when the permissions could not be loaded', () => {
    state.isLoading = false;
    render(guard());
    expect(screen.getByText('page')).toBeInTheDocument();
  });

  it('shows 401 for a page the role may not read', () => {
    Object.assign(state, { permissions: teacher({ 'students.read': false }), isLoading: false });
    render(guard());
    expect(screen.getByText('401')).toBeInTheDocument();
    expect(seen).toEqual([]);
  });
});
