import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import SecurityOverview from '../components/security-overview';
import type { AuthenticationMethodsState } from '../hooks/useAuthenticationMethods';

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { account: { avatar: '/statics/me.webp', firstName: 'สมชาย', lastName: 'ใจดี' } } }),
}));
vi.mock('@/hooks/useImageQuery', () => ({ default: (src: string) => ({ image: src, isLoading: false }) }));

vi.mock('@/libs/better-auth/client', () => ({
  authClient: {
    listSessions: async () => ({
      data: ['other', 'current'].map((id) => ({
        id,
        token: 'private-token',
        createdAt: new Date(),
        userAgent: 'Windows Chrome',
      })),
      error: null,
    }),
  },
}));

it.each(['test@example.com', 'internal@legacy.nktc.invalid'])(
  'uses the profile photo and filters email %s',
  async (email) => {
    const client = new QueryClient();
    const methods = {
      isSessionPending: false,
      session: {
        user: { name: 'Test User', email, emailVerified: true, twoFactorEnabled: false },
        session: { id: 'current' },
      },
    } as AuthenticationMethodsState;
    render(
      <QueryClientProvider client={client}>
        <SecurityOverview methods={methods} />
      </QueryClientProvider>,
    );
    expect(await screen.findByText('อุปกรณ์นี้')).toBeInTheDocument();
    expect(screen.getAllByText('Windows / Chrome')).toHaveLength(2);
    expect(screen.getByAltText('รูปโปรไฟล์')).toHaveAttribute('src', '/statics/me.webp');
    expect(screen.getByText('สมชาย ใจดี')).toBeInTheDocument();
    if (email.endsWith('.invalid')) {
      expect(screen.queryByText(email)).toBeNull();
      expect(screen.queryByDisplayValue(email)).toBeNull();
      expect(screen.queryByText('ยืนยันแล้ว')).toBeNull();
    } else {
      expect(screen.getByText('ยืนยันแล้ว')).toBeInTheDocument();
      expect(screen.getByDisplayValue(email)).toBeInTheDocument();
    }
    expect(screen.getByText('ยังไม่เปิดใช้งาน')).toBeInTheDocument();
    expect(JSON.stringify(client.getQueriesData({}))).not.toContain('private-token');
  },
);
