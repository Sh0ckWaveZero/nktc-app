import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';

import { resolveLoginErrorMessage, resolvePasskeyErrorMessage } from '../utils/resolve-login-error';

const createAxiosError = (status: number, data: Record<string, unknown>) =>
  new AxiosError('Request failed', undefined, undefined, undefined, {
    status,
    statusText: 'Error',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data,
  });

describe('resolveLoginErrorMessage', () => {
  it('returns origin error for 403 or INVALID_ORIGIN', () => {
    expect(resolveLoginErrorMessage({ status: 403, code: 'INVALID_ORIGIN' })).toContain('ยืนยันต้นทาง');
    expect(resolveLoginErrorMessage(createAxiosError(403, { code: 'INVALID_ORIGIN' }))).toContain('ยืนยันต้นทาง');
  });

  it('returns rate limit error for 429', () => {
    expect(resolveLoginErrorMessage({ status: 429 })).toContain('บ่อยเกินไป');
    expect(resolveLoginErrorMessage(createAxiosError(429, { errorCode: 'TOO_MANY_REQUESTS' }))).toContain('บ่อยเกินไป');
  });

  it('returns server error for 5xx responses', () => {
    expect(resolveLoginErrorMessage(createAxiosError(502, { message: 'Bad Gateway' }))).toContain('เซิร์ฟเวอร์ขัดข้อง');
  });

  it('falls back to credentials message for 401 and unknown errors', () => {
    expect(resolveLoginErrorMessage({ status: 401, code: 'INVALID_USERNAME_OR_PASSWORD' })).toContain(
      'ตรวจสอบชื่อผู้ใช้งานและรหัสผ่าน',
    );
    expect(resolveLoginErrorMessage(new Error('boom'))).toContain('ตรวจสอบชื่อผู้ใช้งานและรหัสผ่าน');
  });
});

describe('resolvePasskeyErrorMessage', () => {
  it('returns domain mismatch message for SecurityError / rpId errors', () => {
    expect(resolvePasskeyErrorMessage(new Error('SecurityError: The relying party ID is invalid'))).toContain(
      'RP ID',
    );
  });

  it('returns origin error for 403 responses', () => {
    expect(resolvePasskeyErrorMessage({ status: 403, code: 'INVALID_ORIGIN' })).toContain('ยืนยันต้นทาง');
  });
});
