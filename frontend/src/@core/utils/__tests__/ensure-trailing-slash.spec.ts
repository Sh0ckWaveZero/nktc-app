import { describe, expect, it } from 'vitest';

import { ensureTrailingSlash } from '../ensure-trailing-slash';

describe('ensureTrailingSlash', () => {
  it('adds trailing slash to relative API paths and preserves query/hash', () => {
    expect(ensureTrailingSlash('/auth/prepare-better-auth')).toBe('/auth/prepare-better-auth/');
    expect(ensureTrailingSlash('/students?page=1&limit=25')).toBe('/students/?page=1&limit=25');
    expect(ensureTrailingSlash('/users#security')).toBe('/users/#security');
  });

  it('adds trailing slash to absolute URLs without losing query strings', () => {
    expect(ensureTrailingSlash('https://app1.midseelee.com/api/auth/better-auth/sign-in/username')).toBe(
      'https://app1.midseelee.com/api/auth/better-auth/sign-in/username/',
    );
    expect(ensureTrailingSlash('https://app1.midseelee.com/api/auth/better-auth/get-session?disableCookieCache=1')).toBe(
      'https://app1.midseelee.com/api/auth/better-auth/get-session/?disableCookieCache=1',
    );
  });

  it('leaves paths with trailing slash or file extensions unchanged', () => {
    expect(ensureTrailingSlash('/auth/me/')).toBe('/auth/me/');
    expect(ensureTrailingSlash('/statics/avatar.webp')).toBe('/statics/avatar.webp');
    expect(ensureTrailingSlash('https://app1.midseelee.com/files/report.pdf?v=2')).toBe(
      'https://app1.midseelee.com/files/report.pdf?v=2',
    );
    expect(ensureTrailingSlash('')).toBe('');
  });
});
