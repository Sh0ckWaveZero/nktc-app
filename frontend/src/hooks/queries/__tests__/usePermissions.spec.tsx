import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ComponentProps, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PERMISSIONS } from '@/configs/permissions';
import { AuthContext } from '@/context/AuthContext';
import { useCurrentPermissions } from '../usePermissions';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/@core/utils/http', () => ({ default: { get } }));

const permissions = { ...DEFAULT_PERMISSIONS.Teacher, 'students.create': false };
const body = { role: 'Teacher', permissions };

const renderFor = (role?: string) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const auth = { user: role ? { id: 'u1', role } : null } as unknown as ComponentProps<typeof AuthContext>['value'];
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <AuthContext value={auth}>{children}</AuthContext>
    </QueryClientProvider>
  );
  return renderHook(() => useCurrentPermissions(), { wrapper }).result;
};

describe('useCurrentPermissions', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ['unwrapped by the interceptor', body],
    ['sent before the interceptor was there', { success: true, data: body }],
  ])('reads a response %s', async (_case, data) => {
    get.mockResolvedValue({ data });
    const result = renderFor('Teacher');
    expect(result.current).toBeUndefined();
    await waitFor(() => expect(result.current).toEqual(permissions));
  });

  it('asks for nothing before the login', () => {
    renderFor();
    expect(get).not.toHaveBeenCalled();
  });
});
