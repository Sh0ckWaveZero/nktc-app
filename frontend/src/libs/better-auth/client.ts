'use client';

import { passkeyClient } from '@better-auth/passkey/client';
import { createAuthClient } from 'better-auth/react';
import { twoFactorClient, usernameClient } from 'better-auth/client/plugins';

import { ensureTrailingSlash } from '@/@core/utils/ensure-trailing-slash';
import { apiConfig } from '@/configs/api';

const origin = typeof window === 'undefined' ? apiConfig.appUrl : window.location.origin;

const fetchWithTrailingSlash: typeof fetch = (input, init) => {
  if (typeof input === 'string') {
    return fetch(ensureTrailingSlash(input), init);
  }
  if (input instanceof URL) {
    return fetch(new URL(ensureTrailingSlash(input.toString())), init);
  }
  const nextUrl = ensureTrailingSlash(input.url);
  if (nextUrl === input.url) return fetch(input, init);
  return fetch(new Request(nextUrl, input), init);
};

/** Better Auth client สำหรับ username, TOTP MFA และ Passkey */
export const authClient = createAuthClient({
  baseURL: `${origin}/api/auth/better-auth`,
  fetchOptions: {
    customFetchImpl: fetchWithTrailingSlash,
  },
  plugins: [usernameClient(), twoFactorClient(), passkeyClient()],
});
