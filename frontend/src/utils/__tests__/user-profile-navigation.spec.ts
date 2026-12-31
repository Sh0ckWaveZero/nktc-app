import { beforeEach, describe, expect, it } from 'vitest';
import { readListParam, readNonNegativeIntParam, writeUrlSearchParams } from '@/hooks/use-url-filter-sync';
import { userProfileHref, userReturnPath } from '../user-profile-navigation';

describe('user-profile-navigation', () => {
  it('builds plain hrefs when returning to default list without filters', () => {
    expect(userProfileHref('t-1')).toBe('/apps/user/view/t-1');
    expect(userProfileHref('t-1', { returnTo: '/apps/teacher/list' })).toBe('/apps/user/view/t-1');
    expect(userProfileHref('u-1', { from: 'users', returnTo: '/apps/user/list' })).toBe(
      '/apps/user/view/u-1?from=users',
    );
  });

  it('preserves filtered returnTo query string on profile links', () => {
    expect(userProfileHref('t-1', { returnTo: '/apps/teacher/list?q=nk200' })).toBe(
      '/apps/user/view/t-1?returnTo=%2Fapps%2Fteacher%2Flist%3Fq%3Dnk200',
    );
    expect(userProfileHref('u-1', { from: 'users', returnTo: '/apps/user/list?q=abc&role=Teacher' })).toBe(
      '/apps/user/view/u-1?from=users&returnTo=%2Fapps%2Fuser%2Flist%3Fq%3Dabc%26role%3DTeacher',
    );
  });

  it('blocks external URLs and self-loops in userReturnPath', () => {
    expect(userReturnPath('https://evil.example', '/apps/teacher/list')).toBe('/apps/teacher/list');
    expect(userReturnPath('/apps/user/view/u-2', '/apps/user/list')).toBe('/apps/user/list');
    expect(userReturnPath('//evil.example/apps/teacher/list', '/apps/teacher/list')).toBe('/apps/teacher/list');
    expect(userReturnPath('/apps/teacher/list?q=nk200', '/apps/teacher/list')).toBe('/apps/teacher/list?q=nk200');
  });
});

describe('use-url-filter-sync helpers', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/apps/user/list');
  });

  it('writes non-empty params and removes empty ones without losing unrelated keys', () => {
    writeUrlSearchParams({ q: 'nk200', role: 'Teacher', empty: '' });
    expect(window.location.search).toBe('?q=nk200&role=Teacher');

    writeUrlSearchParams({ q: null, status: 'active' });
    expect(window.location.search).toBe('?role=Teacher&status=active');
  });

  it('reads list and non-negative integer params safely', () => {
    window.history.replaceState(null, '', '/apps/settings/classroom?status=active,inactive&page=2&bad=-1');
    expect(readListParam('status')).toEqual(['active', 'inactive']);
    expect(readNonNegativeIntParam('page', 0)).toBe(2);
    expect(readNonNegativeIntParam('bad', 0)).toBe(0);
    expect(readNonNegativeIntParam('missing', 10)).toBe(10);
  });
});
