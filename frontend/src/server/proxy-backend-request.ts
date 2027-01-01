import { NextRequest, NextResponse } from 'next/server';

import {
  clearAuthCookies,
  readAuthTokens,
  removeTokenCookies,
  setAuthCookies,
  type AuthTokens,
} from '@/server/auth-cookies';
import { backendServerConfig } from '@/server/backend';

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

const REFRESH_PATH = 'auth/refresh';
const LOGOUT_PATH = 'auth/logout';
const CHANGE_PASSWORD_PATH = 'auth/update/password';
const TOKEN_ISSUING_PATHS = new Set(['auth/login', 'auth/token-exchange', REFRESH_PATH]);
const BETTER_AUTH_PATH = 'auth/better-auth';

const buildForwardHeaders = (request: NextRequest, path: string, token?: string): Headers => {
  const headers = new Headers();

  request.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });

  const cookies = removeTokenCookies(headers.get('cookie') ?? '');
  if (cookies) {
    headers.set('cookie', cookies);
  } else {
    headers.delete('cookie');
  }

  if (token && !headers.has('authorization') && !path.startsWith(BETTER_AUTH_PATH)) {
    headers.set('authorization', `Bearer ${token}`);
  }

  const trustCfHeaders = process.env.TRUST_CF_HEADERS === 'true';
  if (!trustCfHeaders) {
    headers.delete('cf-connecting-ip');
  }
  const clientIp =
    (trustCfHeaders ? request.headers.get('cf-connecting-ip')?.trim() : undefined) ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim();
  if (clientIp && !headers.has('x-forwarded-for')) {
    headers.set('x-forwarded-for', clientIp);
  }
  if (clientIp && !headers.has('x-real-ip')) {
    headers.set('x-real-ip', clientIp);
  }
  if (!headers.has('x-forwarded-host')) {
    headers.set('x-forwarded-host', request.headers.get('host') || '');
  }
  if (!headers.has('x-forwarded-proto')) {
    headers.set('x-forwarded-proto', request.nextUrl.protocol.replace(':', ''));
  }
  return headers;
};

const buildResponseHeaders = (response: Response): Headers => {
  const headers = new Headers();
  const responseHeaders = response.headers as Headers & { getSetCookie?: () => string[] };
  const setCookies = responseHeaders.getSetCookie?.() || [];

  response.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'set-cookie' && setCookies.length) {
      return;
    }
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      headers.append(key, value);
    }
  });

  setCookies.forEach((cookie) => headers.append('set-cookie', cookie));

  return headers;
};

/** Moves the tokens from the JSON body into HttpOnly cookies so page scripts never see them. */
const buildTokenResponse = async (response: Response): Promise<NextResponse> => {
  const { token, refreshToken, ...body } = (await response.json()) as Partial<AuthTokens> & Record<string, unknown>;
  const headers = buildResponseHeaders(response);
  headers.delete('content-encoding');
  const result = NextResponse.json(body, { headers, status: response.status });

  if (token && refreshToken) {
    setAuthCookies(result, { refreshToken, token });
  }

  return result;
};

const unauthorizedResponse = (): NextResponse => {
  const response = NextResponse.json({ message: 'Missing refresh token' }, { status: 401 });
  clearAuthCookies(response);
  return response;
};

/** ส่งคำขอจาก Next.js ไปยัง Elysia โดยรักษา cookie และ Set-Cookie สำหรับ Better Auth */
export const proxyBackendRequest = async (request: NextRequest, path: string[]): Promise<NextResponse> => {
  const cleanPath = path.filter(Boolean);

  if (!cleanPath.length || cleanPath.some((segment) => segment.includes('..'))) {
    return NextResponse.json({ message: 'Invalid backend path' }, { status: 400 });
  }

  const backendPath = cleanPath.join('/');
  const tokens = readAuthTokens(request);
  const isRefresh = backendPath === REFRESH_PATH;

  if (isRefresh && !tokens.refreshToken) {
    return unauthorizedResponse();
  }

  const headers = buildForwardHeaders(request, backendPath, tokens.token);
  let body: string | NextRequest['body'] = null;

  if (isRefresh) {
    headers.set('content-type', 'application/json');
    body = JSON.stringify({ refreshToken: tokens.refreshToken });
  } else if (request.method !== 'GET' && request.method !== 'HEAD') {
    body = request.body;
  }

  try {
    const response = await fetch(backendServerConfig.url(backendPath, request.nextUrl.search), {
      body,
      duplex: 'half',
      headers,
      method: request.method,
      redirect: 'manual',
    } as RequestInit);

    if (response.ok && TOKEN_ISSUING_PATHS.has(backendPath)) {
      return await buildTokenResponse(response);
    }

    const result = new NextResponse(response.body, {
      headers: buildResponseHeaders(response),
      status: response.status,
      statusText: response.statusText,
    });

    const passwordChanged = backendPath === CHANGE_PASSWORD_PATH && request.method === 'PUT' && response.ok;
    if (backendPath === LOGOUT_PATH || passwordChanged || (isRefresh && response.status === 401)) {
      clearAuthCookies(result);
    }

    return result;
  } catch (error) {
    console.error('Backend proxy error:', error);
    const result = NextResponse.json({ message: 'Backend service unavailable' }, { status: 502 });

    if (backendPath === LOGOUT_PATH) {
      clearAuthCookies(result);
    }

    return result;
  }
};
