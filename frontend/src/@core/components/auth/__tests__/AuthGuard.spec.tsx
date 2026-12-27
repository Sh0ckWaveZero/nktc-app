import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AuthGuard from '../AuthGuard';
import GuestGuard from '../GuestGuard';

const redirect = vi.fn();

vi.mock('next/navigation', () => ({
  redirect: (url: string) => redirect(url),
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

const renderGuard = (Guard: typeof AuthGuard) =>
  render(
    <Guard fallback={<div>loading</div>}>
      <div>content</div>
    </Guard>,
  );

beforeEach(() => {
  redirect.mockReset();
  authState.user = null;
  authState.loading = false;
  authState.isInitialized = true;
});

describe('AuthGuard', () => {
  it('should send a signed-out visitor to login and remember the page', () => {
    renderGuard(AuthGuard);

    expect(redirect).toHaveBeenCalledWith('/login?returnUrl=%2Fapps%2Fteacher%2Flist');
  });

  it('should wait while the session is being checked', () => {
    authState.loading = true;

    renderGuard(AuthGuard);

    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('should render the page once the user is loaded', () => {
    authState.user = { id: 'u1' };

    renderGuard(AuthGuard);

    expect(screen.getByText('content')).toBeInTheDocument();
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe('GuestGuard', () => {
  it('should send a signed-in user home', () => {
    authState.user = { id: 'u1' };

    renderGuard(GuestGuard);

    expect(redirect).toHaveBeenCalledWith('/');
  });

  it('should show the page to a visitor', () => {
    renderGuard(GuestGuard);

    expect(screen.getByText('content')).toBeInTheDocument();
  });
});
