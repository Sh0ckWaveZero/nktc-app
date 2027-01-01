import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useImageCacheStore } from '@/store/image-cache';
import useImageQuery, { toStaticsPathIfAbsolute } from '../useImageQuery';

describe('toStaticsPathIfAbsolute', () => {
  it('keeps only the /statics path of a legacy absolute URL', () => {
    expect(toStaticsPathIfAbsolute('https://api.nktc-stu.com/statics/goodness-individual/images/e131d57d.webp')).toBe(
      '/statics/goodness-individual/images/e131d57d.webp',
    );
  });

  it('leaves absolute URLs outside /statics unchanged so they stay blocked', () => {
    expect(toStaticsPathIfAbsolute('https://evil.example.com/x.png')).toBe('https://evil.example.com/x.png');
  });

  it.each(['/statics/avatars/a.webp', 'data:image/png;base64,AAAA', '/images/avatars/1.png', ''])(
    'leaves non-absolute value %s unchanged',
    (value) => {
      expect(toStaticsPathIfAbsolute(value)).toBe(value);
    },
  );
});

describe('useImageQuery', () => {
  const fetchMock = vi.fn<typeof fetch>();
  const imageResponse = () => new Response('image', { headers: { 'content-type': 'image/webp' } });

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:avatar');
    useImageCacheStore.setState({ cache: new Map() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('loads through the same-origin proxy without reading a token from localStorage', async () => {
    window.localStorage.setItem('accessToken', 'secret');
    fetchMock.mockResolvedValue(imageResponse());

    const { result } = renderHook(() => useImageQuery('/statics/avatars/a.webp'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current).toMatchObject({ image: 'blob:avatar', error: null });
    const [requestUrl, init] = fetchMock.mock.calls[0];
    expect(requestUrl).toBe('/api/backend/statics/avatars/a.webp');
    expect(new Headers(init?.headers).has('Authorization')).toBe(false);
  });

  it('shows the default avatar and remembers a failed image', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));

    const { result } = renderHook(() => useImageQuery('/statics/avatars/missing.webp'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.image).toBe('/images/avatars/1.png');
    expect(result.current.error?.message).toBe('Failed to fetch image: 404');
    expect(useImageCacheStore.getState().getError('/statics/avatars/missing.webp')).not.toBeNull();
  });

  it('does not remember an error when the component unmounts during the request', async () => {
    let rejectRequest: (reason: Error) => void = () => {};
    fetchMock.mockReturnValue(
      new Promise((_, reject) => {
        rejectRequest = reject;
      }),
    );

    const { unmount } = renderHook(() => useImageQuery('/statics/avatars/a.webp'));
    unmount();
    rejectRequest(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
    await Promise.resolve();
    await Promise.resolve();

    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(useImageCacheStore.getState().getError('/statics/avatars/a.webp')).toBeNull();
  });
});
