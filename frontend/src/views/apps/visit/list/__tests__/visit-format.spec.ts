import { describe, expect, it } from 'vitest';
import { getNameInitials } from '../visit-format';

describe('getNameInitials', () => {
  it.each([
    ['นายกิตติภพ บุตรสีทัด', 'กบ'],
    ['นางสาวณัฐธิดา ศรีสวัสดิ์', 'ณศ'],
    ['นางสมใจ ดีงาม', 'สด'],
    ['สมชาย ใจดี', 'สใ'],
    ['', '?'],
  ])('skips the name title of "%s"', (fullName, initials) => {
    expect(getNameInitials(fullName)).toBe(initials);
  });
});
