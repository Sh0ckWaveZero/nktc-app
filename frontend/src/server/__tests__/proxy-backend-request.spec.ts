// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { proxyBackendRequest } from '../proxy-backend-request';

const backend = vi.fn<typeof fetch>();
const SESSION = 'nktc_access=old-access; nktc_refresh=old-refresh; nktc-auth.session=keep';

const send = (path: string, init: ConstructorParameters<typeof NextRequest>[1] = {}) =>
  proxyBackendRequest(new NextRequest(`http://localhost:3000/api/backend/${path}`, init), path.split('/'));

const sentHeaders = () => new Headers(backend.mock.lastCall?.[1]?.headers);
const setCookies = (response: Response) => response.headers.getSetCookie();
const cookie = (response: Response, name: string) => setCookies(response).find((value) => value.startsWith(`${name}=`));

describe('proxyBackendRequest session cookies', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', backend);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    backend.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(['auth/login', 'auth/token-exchange'])(
    'should keep the tokens of %s out of the response body',
    async (path) => {
      backend.mockResolvedValue(
        Response.json({ success: true, data: { id: 'u1' }, token: 'new-access', refreshToken: 'new-refresh' }),
      );

      const response = await send(path, { method: 'POST', body: '{}' });

      expect(await response.json()).toEqual({ success: true, data: { id: 'u1' } });
      expect(cookie(response, 'nktc_access')).toMatch(/^nktc_access=new-access;.*HttpOnly.*SameSite=strict/i);
      expect(cookie(response, 'nktc_refresh')).toMatch(/^nktc_refresh=new-refresh;.*HttpOnly.*SameSite=strict/i);
      expect(cookie(response, 'nktc_session')).not.toMatch(/HttpOnly/i);
    },
  );

  it('should sign backend requests from the cookie without forwarding the token cookies', async () => {
    backend.mockResolvedValue(Response.json([]));

    await send('students', { headers: { cookie: SESSION, 'sec-fetch-site': 'same-origin' } });

    expect(sentHeaders().get('authorization')).toBe('Bearer old-access');
    expect(sentHeaders().get('cookie')).toBe('nktc-auth.session=keep');
  });

  it.each(['cross-site', 'same-site'])('should not sign a %s request', async (site) => {
    backend.mockResolvedValue(Response.json([]));

    await send('students', { headers: { cookie: SESSION, 'sec-fetch-site': site } });

    expect(sentHeaders().get('authorization')).toBeNull();
  });

  it('should refresh with the cookie token and rotate both cookies', async () => {
    backend.mockResolvedValue(Response.json({ token: 'new-access', refreshToken: 'new-refresh' }));

    const response = await send('auth/refresh', { method: 'POST', headers: { cookie: SESSION } });

    expect(backend.mock.lastCall?.[1]?.body).toBe(JSON.stringify({ refreshToken: 'old-refresh' }));
    expect(await response.json()).toEqual({});
    expect(cookie(response, 'nktc_access')).toContain('new-access');
    expect(cookie(response, 'nktc_refresh')).toContain('new-refresh');
  });

  it('should reject a refresh without a session and never call the backend', async () => {
    const response = await send('auth/refresh', { method: 'POST' });

    expect(response.status).toBe(401);
    expect(backend).not.toHaveBeenCalled();
  });

  it('should clear the session when the refresh token is rejected, but keep it when rate limited', async () => {
    backend.mockResolvedValueOnce(Response.json({}, { status: 401 }));
    const rejected = await send('auth/refresh', { method: 'POST', headers: { cookie: SESSION } });
    expect(cookie(rejected, 'nktc_refresh')).toMatch(/Max-Age=0/i);

    backend.mockResolvedValueOnce(Response.json({}, { status: 429 }));
    const limited = await send('auth/refresh', { method: 'POST', headers: { cookie: SESSION } });
    expect(setCookies(limited)).toEqual([]);
  });

  it('clears the session only after a successful password change', async () => {
    const change = () => send('auth/update/password', { method: 'PUT', headers: { cookie: SESSION } });
    backend.mockResolvedValueOnce(Response.json({}, { status: 400 }));
    expect(setCookies(await change())).toEqual([]);
    backend.mockResolvedValueOnce(Response.json({ message: 'password_update_success' }));
    const response = await change();
    for (const name of ['nktc_access', 'nktc_refresh', 'nktc_session']) {
      expect(cookie(response, name)).toMatch(/Max-Age=0/i);
    }
  });

  it('should clear the session on logout even when the backend is down', async () => {
    backend.mockRejectedValue(new Error('down'));

    const response = await send('auth/logout', { method: 'POST', headers: { cookie: SESSION } });

    expect(response.status).toBe(502);
    expect(cookie(response, 'nktc_access')).toMatch(/Max-Age=0/i);
    expect(cookie(response, 'nktc_refresh')).toMatch(/Max-Age=0/i);
  });

  it('should preserve existing forwarded host and proto headers from an upstream proxy', async () => {
    backend.mockResolvedValue(Response.json([]));

    await send('students', {
      headers: {
        'x-forwarded-host': 'app1.midseelee.com',
        'x-forwarded-proto': 'https',
      },
    });

    expect(sentHeaders().get('x-forwarded-host')).toBe('app1.midseelee.com');
    expect(sentHeaders().get('x-forwarded-proto')).toBe('https');
  });

  it('should strip untrusted cf-connecting-ip unless TRUST_CF_HEADERS=true', async () => {
    backend.mockResolvedValue(Response.json([]));
    const original = process.env.TRUST_CF_HEADERS;
    try {
      delete process.env.TRUST_CF_HEADERS;
      await send('students', {
        headers: {
          'cf-connecting-ip': '203.0.113.10',
        },
      });
      expect(sentHeaders().get('cf-connecting-ip')).toBeNull();
      expect(sentHeaders().get('x-forwarded-for')).toBeNull();

      process.env.TRUST_CF_HEADERS = 'true';
      await send('students', {
        headers: {
          'cf-connecting-ip': '203.0.113.10',
        },
      });
      expect(sentHeaders().get('x-forwarded-for')).toBe('203.0.113.10');
      expect(sentHeaders().get('x-real-ip')).toBe('203.0.113.10');
    } finally {
      if (original === undefined) delete process.env.TRUST_CF_HEADERS;
      else process.env.TRUST_CF_HEADERS = original;
    }
  });
});
