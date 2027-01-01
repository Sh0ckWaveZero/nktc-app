// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '@/app/api/avatar-proxy/[...path]/route';

const backend = vi.fn();
const PATH = ['statics', 'avatars', 'students', 'a.webp'];

const getAvatar = (cookie = 'nktc_access=token-1', path = PATH) =>
  GET(new NextRequest(`http://localhost/api/avatar-proxy/${path.join('/')}`, { headers: { cookie } }), {
    params: Promise.resolve({ path }),
  });

beforeEach(() => vi.stubGlobal('fetch', backend));
afterEach(() => {
  vi.unstubAllGlobals();
  backend.mockReset();
});

describe('avatar proxy', () => {
  it('sends the session to the backend and keeps the photo out of shared caches', async () => {
    backend.mockResolvedValue(new Response('photo', { headers: { 'content-type': 'image/webp' } }));

    const response = await getAvatar();

    expect(new Headers(backend.mock.lastCall?.[1].headers).get('authorization')).toBe('Bearer token-1');
    expect(backend.mock.lastCall?.[1].cache).toBe('no-store');
    expect(response.headers.get('cache-control')).toBe('private, max-age=3600');
    expect(await response.text()).toBe('photo');
  });

  it.each([401, 404, 429])('answers a backend %i with an uncached placeholder', async (status) => {
    backend.mockResolvedValue(new Response(null, { status }));

    const response = await getAvatar();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/gif');
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('does not ask the backend without a session', async () => {
    expect((await getAvatar('')).headers.get('x-avatar-status')).toBe('unauthorized');
    expect(backend).not.toHaveBeenCalled();
  });

  it('rejects paths outside statics', async () => {
    expect((await getAvatar(undefined, ['auth', 'me'])).status).toBe(400);
  });
});
