import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Home from '@/app/(dynamic)/home/page';

const { state, redirect } = vi.hoisted(() => ({
  state: { role: 'Student' },
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect ${path}`);
  }),
}));

vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { role: state.role } }) }));
vi.mock('@/@core/components/auth/AclGuard', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/views/pages/home/HomePage', () => ({ default: () => <p>home</p> }));

describe('/home', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends a student to their own overview', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    state.role = 'Student';
    expect(() => render(<Home />)).toThrow('redirect /apps/student/overview');
  });

  it.each(['Admin', 'Teacher', 'Parent'])('shows the home page to %s', (role) => {
    state.role = role;
    render(<Home />);
    expect(screen.getByText('home')).toBeInTheDocument();
    expect(redirect).not.toHaveBeenCalled();
  });
});
