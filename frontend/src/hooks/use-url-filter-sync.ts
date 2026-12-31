import { useEffect } from 'react';

export type UrlParamValue = string | number | null | undefined;
export type UrlParamMap = Record<string, UrlParamValue>;

/** อ่าน query string ปัจจุบันจาก browser URL */
export const readUrlSearchParams = (): URLSearchParams => {
  if (typeof window === 'undefined') {
    return new URLSearchParams();
  }
  return new URLSearchParams(window.location.search);
};

/** อ่านค่าจำนวนเต็มไม่ติดลบจาก query string */
export const readNonNegativeIntParam = (key: string, fallback: number): number => {
  const raw = readUrlSearchParams().get(key);
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

/** อ่านค่ารายการที่คั่นด้วยจุลภาคจาก query string */
export const readListParam = (key: string): string[] => {
  const raw = readUrlSearchParams().get(key);
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

/** เขียนเฉพาะ key ที่ระบุลง query string โดยลบค่าว่างและไม่สร้าง history entry ใหม่ */
export const writeUrlSearchParams = (updates: UrlParamMap): void => {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(updates)) {
    const text = value === null || value === undefined ? '' : String(value);
    if (text === '') {
      params.delete(key);
    } else {
      params.set(key, text);
    }
  }
  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextUrl !== currentUrl) {
    window.history.replaceState(null, '', nextUrl);
  }
};

/** ซิงก์ค่าตัวกรองและการค้นหากับ query string ใน URL โดยอัตโนมัติ */
export const useSyncUrlParams = (params: UrlParamMap): void => {
  const serialized = JSON.stringify(params);
  useEffect(() => {
    writeUrlSearchParams(JSON.parse(serialized) as UrlParamMap);
  }, [serialized]);
};
