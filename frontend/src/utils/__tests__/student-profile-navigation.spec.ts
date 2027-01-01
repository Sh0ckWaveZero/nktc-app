import { expect, it } from 'vitest';
import { studentProfileHref, studentReturnPath } from '../student-profile-navigation';

it('preserves the originating list and its filters even when opened in a new tab', () => {
  const source = '/apps/visit/sdq/?classroom=A&page=2';
  const url = new URL(studentProfileHref('student-1', source), 'https://local.invalid');
  expect(url.pathname).toBe('/apps/student/view/student-1');
  expect(studentReturnPath(url.searchParams.get('returnTo'))).toBe(source);
});

it.each([null, '//outside.invalid', '/apps/../login', '/apps/student/view/other', 'https://outside.invalid'])(
  'falls back to the student list for %s',
  (source) => {
    expect(studentReturnPath(source)).toBe('/apps/student/list');
  },
);
