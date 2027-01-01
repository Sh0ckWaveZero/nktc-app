import { useMemo, useSyncExternalStore } from 'react';

type Preference = string | boolean | string[] | null;

const listeners = new Set<() => void>();
/** ค่าที่ browser ไม่ยอมให้บันทึก เก็บไว้ใช้จนกว่าจะปิดหน้า */
const unsaved = new Map<string, string>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const read = (key: string): string | null => {
  const pending = unsaved.get(key);
  if (pending !== undefined) return pending;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, raw: string): void => {
  try {
    localStorage.setItem(key, raw);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, raw);
  }
  listeners.forEach((listener) => listener());
};

const parse = <T extends Preference>(raw: string | null, initial: T): T => {
  try {
    const saved: unknown = JSON.parse(raw ?? 'null');
    const isValid =
      initial === null || Array.isArray(initial)
        ? Array.isArray(saved) && saved.every((item) => typeof item === 'string')
        : typeof saved === typeof initial;
    return isValid ? (saved as T) : initial;
  } catch {
    return initial;
  }
};

/** จดจำตัวเลือกของรายงานใน browser แยกตามประเภทและช่วงเวลา */
export const useReportPreference = <T extends Preference>(key: string, initial: T) => {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = useMemo(() => parse(raw, initial), [raw, initial]);
  const setValue = (next: T): void => write(key, JSON.stringify(next));
  return [value, setValue] as const;
};
