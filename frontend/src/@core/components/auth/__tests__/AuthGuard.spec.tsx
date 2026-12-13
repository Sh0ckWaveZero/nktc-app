import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AuthGuard from '../AuthGuard';

const replace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/apps/teacher/list',
}));

const authState = {
  user: null as { id: string } | null,
  loading: false,
  isInitialized: true,
};

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => authState,
}));

const renderGuard = () =>
  render(
    <AuthGuard fallback={<div>loading</div>}>
      <div>protected</div>
    </AuthGuard>,
  );

describe('AuthGuard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    replace.mockReset();
    authState.user = null;
    authState.loading = false;
    authState.isInitialized = true;
  });

  it('redirects to login when userData is left behind without an access token', async () => {
    window.localStorage.setItem('userData', JSON.stringify({ id: 'stale' }));

    renderGuard();

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?returnUrl=%2Fapps%2Fteacher%2Flist'));
    expect(window.localStorage.getItem('userData')).toBeNull();
  });

  it('redirects to login when there is no auth data', async () => {
    renderGuard();

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?returnUrl=%2Fapps%2Fteacher%2Flist'));
  });

  it('renders children once the user is loaded', async () => {
    window.localStorage.setItem('accessToken', 'token');
    authState.user = { id: 'u1' };

    renderGuard();

    expect(await screen.findByText('protected')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
