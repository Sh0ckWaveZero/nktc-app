import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import httpClient from '@/@core/utils/http';
import {
  useAdminDataRequests,
  useMyConsents,
  useMyDataRequests,
  usePrivacyPolicy,
} from '../usePrivacy';

vi.mock('@/@core/utils/http', () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

const createWrapper = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'QueryWrapper';
  return Wrapper;
};

describe('usePrivacy hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns already-unwrapped response data from Axios interceptor', async () => {
    const policy = {
      policyVersion: '2026-12-30',
      controller: { name: 'NKTC', acronym: 'NKTC', contactEmail: 'dpo@example.com', dataResidency: 'Thailand' },
      purposes: [],
      retentionPolicies: [],
      cookies: [],
    };
    vi.mocked(httpClient.get).mockResolvedValueOnce({ data: policy });

    const { result } = renderHook(() => usePrivacyPolicy(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(policy);
  });

  it('also unwraps wrapped { success, data } responses cleanly', async () => {
    const consents = { policyVersion: '2026-12-30', items: [] };
    vi.mocked(httpClient.get).mockResolvedValueOnce({ data: { success: true, data: consents } });

    const { result } = renderHook(() => useMyConsents(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(consents);
  });

  it('returns my requests and admin requests without undefined errors', async () => {
    vi.mocked(httpClient.get)
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: { rows: [], total: 0 } });

    const wrapper = createWrapper();
    const myRes = renderHook(() => useMyDataRequests(), { wrapper });
    const adminRes = renderHook(() => useAdminDataRequests(true), { wrapper });

    await waitFor(() => expect(myRes.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(adminRes.result.current.isSuccess).toBe(true));
    expect(myRes.result.current.data).toEqual([]);
    expect(adminRes.result.current.data).toEqual({ rows: [], total: 0 });
  });
});
