import { describe, expect, it } from 'vitest';

import { getHistoryColumns } from '../history-columns';
import { describeActivity } from '../utils/describe-activity';
import { getActor } from '../utils/get-actor';
import { describeClient } from '../utils/describe-client';
import { getChanges } from '../utils/get-changes';
import { formatLogDay } from '../utils/format-log-time';

const CHROME = 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

describe('describeClient', () => {
  it.each([
    [`Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${CHROME}`, 'Chrome บน Windows', false],
    [`Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${CHROME} Edg/140.0`, 'Edge บน Windows', false],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15', 'Safari บน macOS', false],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) CriOS/140.0 Mobile Safari/604.1',
      'Chrome บน iPhone',
      true,
    ],
    ['Mozilla/5.0 (Linux; Android 14; K) Chrome/140.0 Mobile Safari/537.36 Line/15.0', 'LINE บน Android', true],
    ['curl/8.0', 'ไม่รู้จักอุปกรณ์', false],
  ])('names %s', (userAgent, name, isMobile) => {
    expect(describeClient(userAgent)).toEqual({ name, isMobile });
  });

  it('returns nothing when the log has no client', () => {
    expect(describeClient(null, null)).toBeNull();
  });
});

describe('describeActivity', () => {
  it('drops the login detail that repeats the label', () => {
    expect(describeActivity({ action: 'Login', detail: 'User t1 logged in' })).toMatchObject({
      label: 'เข้าสู่ระบบ',
      detail: '',
    });
  });

  it.each([
    ['RESET_ALL_GOODNESS_RECORDS', 'Reset all goodness summary records (1200 records)', '1,200 รายการ'],
    ['RESET_ALL_TEACHER_LOGIN_DAYS', 'Reset login day history for 45 teachers', 'ครู 45 คน'],
    ['ResetMFA', 'Admin Admin01 reset MFA for user t1', 'ผู้ใช้ t1'],
    ['PROMOTE_CLASSROOM', 'เลื่อนชั้นนักเรียน 3 คน จาก "ก"', '3 คน จาก "ก"'],
  ])('shortens the detail of %s', (action, detail, expected) => {
    expect(describeActivity({ action, detail }).detail).toBe(expected);
  });

  it.each([
    ['UPDATE_STUDENT', 'แก้ไขข้อมูลนักเรียน'],
    ['DELETE_CLASSROOM', 'ลบห้องเรียน'],
    ['IMPORT_STUDENTS', 'นำเข้าข้อมูลนักเรียน'],
    ['DELETE_ACCOUNT', 'ลบบัญชีผู้ใช้'],
    ['LoginFailed', 'เข้าสู่ระบบไม่สำเร็จ'],
    ['ENABLE_MFA', 'เปิดใช้ MFA'],
    ['CREATE_SDQ', 'บันทึกแบบประเมิน SDQ'],
    ['DELETE_ALL_CLASSROOM_STUDENTS', 'ลบนักเรียนทั้งห้อง'],
  ])('names %s', (action, label) => {
    expect(describeActivity({ action, detail: 'x' })).toMatchObject({ label, detail: 'x' });
  });

  it('keeps an unknown action readable', () => {
    expect(describeActivity({ action: 'Export', detail: '' }).label).toBe('Export');
  });
});

describe('getChanges', () => {
  it('pairs old and new values and hides private ones', () => {
    const changes = getChanges({
      model: 'Student',
      fieldName: 'firstName,idCard,classroom',
      oldValue: '{"firstName":"ก","classroom":null}',
      newValue: '{"firstName":"ข","classroom":"ปวช.2/1"}',
    });

    expect(changes).toMatchObject([
      { label: 'ชื่อ', previous: 'ก', next: 'ข', isPrivate: false },
      { label: 'เลขประจำตัวประชาชน', isPrivate: true },
      { label: 'ห้องเรียน', previous: 'ไม่ได้ระบุ', next: 'ปวช.2/1' },
    ]);
  });

  it('is empty for logs without changes', () => {
    expect(getChanges({ model: 'User', fieldName: null, oldValue: null, newValue: null })).toEqual([]);
  });
});

describe('formatLogDay', () => {
  const now = new Date(2026, 11, 29, 9, 0);

  it('names today and yesterday only', () => {
    expect(formatLogDay(new Date(2026, 11, 29, 0, 5), now)).toBe('วันนี้');
    expect(formatLogDay(new Date(2026, 11, 28, 23, 55), now)).toBe('เมื่อวาน');
    expect(formatLogDay(new Date(2026, 11, 27, 12, 0), now)).toMatch(/27/);
  });
});

describe('getActor', () => {
  it('names the person, and falls back to the recorded username of a deleted user', () => {
    expect(getActor({ createdBy: 'u1', actor: { username: 't1', name: 'นายก ข', role: 'Teacher' } })).toEqual({
      name: 'นายก ข',
      username: 't1',
    });
    expect(getActor({ createdBy: 'gone', actor: null })).toEqual({ name: 'gone', username: '' });
  });
});

describe('getHistoryColumns', () => {
  it('shows who did it only in the history of everyone', () => {
    const fields = (showsActor: boolean) => getHistoryColumns(() => {}, showsActor).map(({ field }) => field);
    expect(fields(true)).toContain('actor');
    expect(fields(false)).not.toContain('actor');
  });
});
