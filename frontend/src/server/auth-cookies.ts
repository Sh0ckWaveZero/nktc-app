import type { NextRequest, NextResponse } from 'next/server';

import { SESSION_HINT_COOKIE } from '@/configs/session';

const ACCESS_COOKIE = 'nktc_access';
const REFRESH_COOKIE = 'nktc_refresh';
const TOKEN_COOKIES = [ACCESS_COOKIE, REFRESH_COOKIE];

// Same lifetime as the backend refresh token.
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export interface AuthTokens {
  token: string;
  refreshToken: string;
}

const tokenCookieOptions = () => ({
  httpOnly: true,
  maxAge: SESSION_MAX_AGE_SECONDS,
  path: '/api',
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
});

/** Browsers send Sec-Fetch-Site; a request started by another site must not use the session. */
const isSameOriginRequest = (request: NextRequest): boolean => {
  const site = request.headers.get('sec-fetch-site');
  return site === null || site === 'same-origin' || site === 'none';
};

export const readAuthTokens = (request: NextRequest): Partial<AuthTokens> => {
  if (!isSameOriginRequest(request)) {
    return {};
  }

  return {
    refreshToken: request.cookies.get(REFRESH_COOKIE)?.value,
    token: request.cookies.get(ACCESS_COOKIE)?.value,
  };
};

export const removeTokenCookies = (cookieHeader: string): string =>
  cookieHeader
    .split(';')
    .map((cookie) => cookie.trim())
    .filter((cookie) => cookie && !TOKEN_COOKIES.includes(cookie.split('=')[0]))
    .join('; ');

export const setAuthCookies = (response: NextResponse, { token, refreshToken }: AuthTokens): void => {
  response.cookies.set(ACCESS_COOKIE, token, tokenCookieOptions());
  response.cookies.set(REFRESH_COOKIE, refreshToken, tokenCookieOptions());
  response.cookies.set(SESSION_HINT_COOKIE, '1', {
    ...tokenCookieOptions(),
    httpOnly: false,
    path: '/',
    sameSite: 'lax',
  });
};

export const clearAuthCookies = (response: NextResponse): void => {
  TOKEN_COOKIES.forEach((name) => response.cookies.set(name, '', { ...tokenCookieOptions(), maxAge: 0 }));
  response.cookies.set(SESSION_HINT_COOKIE, '', { maxAge: 0, path: '/' });
};
