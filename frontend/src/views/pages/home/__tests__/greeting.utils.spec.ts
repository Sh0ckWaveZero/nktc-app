import { describe, expect, it } from 'vitest';
import { getGreeting } from '../greeting.utils';

describe('getGreeting', () => {
  it('greets in the morning before noon in Bangkok', () => {
    expect(getGreeting(new Date('2026-12-28T03:00:00Z'))).toBe('สวัสดีตอนเช้า');
  });

  it('greets in the afternoon from noon until 17:00 in Bangkok', () => {
    expect(getGreeting(new Date('2026-12-28T09:00:00Z'))).toBe('สวัสดีตอนบ่าย');
  });

  it('greets in the evening from 17:00 in Bangkok', () => {
    expect(getGreeting(new Date('2026-12-28T11:00:00Z'))).toBe('สวัสดีตอนค่ำ');
  });
});
