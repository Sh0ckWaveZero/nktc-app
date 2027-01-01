import { describe, expect, it } from 'vitest';
import { resolveReturnUrl } from '../utils/resolve-return-url';

const ORIGIN = 'https://app.example';

describe('resolveReturnUrl', () => {
  it('keeps the path, query and hash of a same-origin return url', () => {
    expect(resolveReturnUrl('/apps/teacher/list?page=2#top', ORIGIN)).toBe(`${ORIGIN}/apps/teacher/list?page=2#top`);
  });

  it.each([null, '', '/', '/login', '/login/?returnUrl=/home', 'home', 'https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', '//', 'javascript:alert(1)'])(
    'falls back to /home for %j',
    (returnUrl) => {
      expect(resolveReturnUrl(returnUrl, ORIGIN)).toBe('/home');
    },
  );

  it('never yields a protocol-relative url from dot segments', () => {
    expect(new URL(resolveReturnUrl('/.//evil.example', ORIGIN), ORIGIN).origin).toBe(ORIGIN);
  });
});
