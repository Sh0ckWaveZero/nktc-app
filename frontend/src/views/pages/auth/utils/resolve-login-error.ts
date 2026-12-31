import { isAxiosError } from 'axios';

interface AuthErrorLike {
  status?: number;
  code?: string;
  message?: string;
}

const LOGIN_ERROR_MESSAGES = {
  credentials: 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบชื่อผู้ใช้งานและรหัสผ่าน',
  origin: 'ไม่สามารถยืนยันต้นทางของคำขอได้ กรุณาเข้าผ่านโดเมนที่ได้รับอนุญาตหรือรีเฟรชหน้าเว็บ',
  rateLimit: 'พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง',
  server: 'เซิร์ฟเวอร์ขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง',
  passkey: 'ไม่สามารถเข้าสู่ระบบด้วย Passkey ได้',
  passkeyDomain: 'Passkey ไม่ตรงกับโดเมนที่ใช้งานอยู่ กรุณาตรวจสอบการตั้งค่า RP ID',
} as const;

const extractAuthError = (error: unknown): AuthErrorLike => {
  if (isAxiosError<{ errorCode?: string; code?: string; message?: string }>(error)) {
    return {
      status: error.response?.status,
      code: error.response?.data?.code ?? error.response?.data?.errorCode,
      message: error.response?.data?.message ?? error.message,
    };
  }
  if (error && typeof error === 'object') {
    const candidate = error as AuthErrorLike;
    return {
      status: typeof candidate.status === 'number' ? candidate.status : undefined,
      code: typeof candidate.code === 'string' ? candidate.code : undefined,
      message: typeof candidate.message === 'string' ? candidate.message : undefined,
    };
  }
  return {};
};

/** แปลง error จากขั้นตอนเข้าสู่ระบบให้เป็นข้อความภาษาไทยที่ระบุสาเหตุได้ชัดเจน */
export const resolveLoginErrorMessage = (error: unknown): string => {
  const { status, code, message } = extractAuthError(error);
  const normalizedCode = code?.toUpperCase() ?? '';

  if (
    normalizedCode === 'ACCOUNT_LOCKED_INACTIVITY' ||
    normalizedCode === 'ACCOUNT_LOCKED' ||
    normalizedCode === 'ACCOUNT_SUSPENDED'
  ) {
    return (
      message ||
      'บัญชีนี้ไม่สามารถเข้าใช้งานได้ กรุณาติดต่อผู้ดูแลระบบเพื่อปลดล็อก'
    );
  }
  if (status === 403 || normalizedCode === 'INVALID_ORIGIN' || normalizedCode === 'MISSING_OR_NULL_ORIGIN') {
    return LOGIN_ERROR_MESSAGES.origin;
  }
  if (status === 429 || normalizedCode.includes('TOO_MANY_REQUESTS')) {
    return LOGIN_ERROR_MESSAGES.rateLimit;
  }
  if (status !== undefined && status >= 500) {
    return LOGIN_ERROR_MESSAGES.server;
  }
  return LOGIN_ERROR_MESSAGES.credentials;
};

/** แปลง error จากการเข้าสู่ระบบด้วย Passkey */
export const resolvePasskeyErrorMessage = (error: unknown): string => {
  const { status, code, message } = extractAuthError(error);
  const combined = `${code ?? ''} ${message ?? ''}`.toLowerCase();

  if (status === 403 || code?.toUpperCase() === 'INVALID_ORIGIN') {
    return LOGIN_ERROR_MESSAGES.origin;
  }
  if (combined.includes('securityerror') || combined.includes('relying party') || combined.includes('rpid')) {
    return LOGIN_ERROR_MESSAGES.passkeyDomain;
  }
  if (status === 429) {
    return LOGIN_ERROR_MESSAGES.rateLimit;
  }
  if (status !== undefined && status >= 500) {
    return LOGIN_ERROR_MESSAGES.server;
  }
  return LOGIN_ERROR_MESSAGES.passkey;
};
