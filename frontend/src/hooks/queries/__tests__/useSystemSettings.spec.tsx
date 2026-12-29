import { createElement, type ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import httpClient from '@/@core/utils/http';
import { AuthContext } from '@/context/AuthContext';
import type { AuthValuesType } from '@/context/types';
import { DEFAULT_BRANDING, useSystemSettings } from '../useSystemSettings';

vi.mock('@/@core/utils/http');

const renderSettingsHook = (user: { id: string } | null) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useSystemSettings(), {
    wrapper: ({ children }: { children: ReactNode }) =>
      createElement(
        QueryClientProvider,
        { client },
        createElement(
          AuthContext.Provider,
          {
            value: {
              user,
              loading: false,
              setLoading: vi.fn(),
              logout: vi.fn(),
              isInitialized: true,
              setUser: vi.fn(),
              setIsInitialized: vi.fn(),
              login: vi.fn(),
              register: vi.fn(),
            } satisfies AuthValuesType,
          },
          children,
        ),
      ),
  });
};

describe('useSystemSettings', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads only public branding before login from unwrapped responses', async () => {
    vi.mocked(httpClient.get).mockResolvedValue({ data: { fontFamily: 'Prompt' } });

    const { result } = renderSettingsHook(null);

    await waitFor(() => expect(result.current.settings.branding.fontFamily).toBe('Prompt'));
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith(expect.stringMatching(/system-settings\/branding$/));
    expect(result.current.settings.branding.fontFamily).toBe('Prompt');
  });

  it('loads private system settings after login from unwrapped responses', async () => {
    vi.mocked(httpClient.get)
      .mockResolvedValueOnce({ data: { collegeName: 'NKTC', branding: {} } })
      .mockResolvedValueOnce({ data: {} });

    const { result } = renderSettingsHook({ id: 'admin-1' });

    await waitFor(() => expect(result.current.settings.collegeName).toBe('NKTC'));
    expect(httpClient.get).toHaveBeenCalledTimes(2);
    expect(httpClient.get).toHaveBeenCalledWith(expect.not.stringMatching(/system-settings\/branding$/));
    expect(result.current.settings.collegeName).toBe('NKTC');
  });

  it('keeps all built-in artwork when saved branding only has an uploaded image', async () => {
    const uploaded = { id: 'saved-upload', name: 'ภาพเดิม', type: 'upload', src: 'data:image/png;base64,iVBORw0KGgo=' };
    const savedBranding = { background: uploaded, backgrounds: [uploaded] };
    vi.mocked(httpClient.get)
      .mockResolvedValueOnce({ data: { collegeName: 'NKTC', branding: savedBranding } })
      .mockResolvedValueOnce({ data: savedBranding });

    const { result } = renderSettingsHook({ id: 'admin-1' });

    await waitFor(() => expect(result.current.settings.branding.background.id).toBe('saved-upload'));
    expect(result.current.settings.branding.backgrounds).toHaveLength(24);
    expect(result.current.settings.branding.backgrounds.map((background) => background.id)).toContain('architecture');
  });

  it('updates cached branding from the unwrapped PUT response before refetch settles', async () => {
    const updatedBranding = { ...DEFAULT_BRANDING, opacity: 0.45, fontFamily: 'Sarabun' as const };
    vi.mocked(httpClient.get)
      .mockResolvedValueOnce({ data: { collegeName: 'NKTC', branding: DEFAULT_BRANDING } })
      .mockResolvedValueOnce({ data: DEFAULT_BRANDING })
      .mockImplementation(() => new Promise(() => undefined));
    vi.mocked(httpClient.put).mockResolvedValueOnce({ data: updatedBranding });

    const { result } = renderSettingsHook({ id: 'admin-1' });
    await waitFor(() => expect(result.current.settings.collegeName).toBe('NKTC'));

    await act(async () => {
      await result.current.updateBranding(updatedBranding);
    });

    await waitFor(() => {
      expect(result.current.settings.branding.opacity).toBe(0.45);
      expect(result.current.settings.branding.fontFamily).toBe('Sarabun');
    });
  });
});
