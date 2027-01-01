import { matchesFacet } from '@/@core/components/list-page/facet.utils';

export interface SettingsEntity {
  /** Used in element ids and file names. */
  key: 'classroom' | 'department' | 'program';
  label: string;
  fullLabel: string;
}

export type StatusFilter = ('active' | 'inactive')[];

export const STATUS_OPTIONS: { value: StatusFilter[number]; label: string }[] = [
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
];

export const getErrorMessage = (error: unknown, fallback: string): string => {
  const { response, message } = (error ?? {}) as { response?: { data?: { message?: unknown } }; message?: unknown };

  if (typeof response?.data?.message === 'string') {
    return response.data.message;
  }

  if (typeof message === 'string') {
    return message;
  }

  return fallback;
};

/** ข้อมูลเดิมเก็บสถานะไว้หลายแบบ เช่น Active, true หรือเว้นว่าง ทั้งหมดคือเปิดใช้งาน */
export const isActiveStatus = (status?: string | null) =>
  !['inactive', 'false'].includes(status?.trim().toLowerCase() ?? '');

export const getStatusLabel = (status?: string | null) => (isActiveStatus(status) ? 'เปิดใช้งาน' : 'ปิดใช้งาน');

export const matchesStatusFilter = (status: string | null | undefined, filter: StatusFilter) =>
  matchesFacet(filter, isActiveStatus(status) ? 'active' : 'inactive');

/** `normalizedSearch` must already be trimmed and lower-cased. An empty search matches everything. */
export const matchesSearchText = (normalizedSearch: string, fields: readonly (string | null | undefined)[]) =>
  !normalizedSearch || fields.some((field) => field?.toLowerCase().includes(normalizedSearch));

const TIME_ZONE = 'Asia/Bangkok';
const dateFormatter = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeZone: TIME_ZONE });
const timeFormatter = new Intl.DateTimeFormat('th-TH', { timeStyle: 'short', timeZone: TIME_ZONE });
const dateTimeFormatter = new Intl.DateTimeFormat('th-TH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: TIME_ZONE,
});

export const formatThaiDate = (value: string) => dateFormatter.format(new Date(value));

export const formatThaiTime = (value: string) => timeFormatter.format(new Date(value));

export const formatThaiDateTime = (value?: string) => (value ? dateTimeFormatter.format(new Date(value)) : '-');

export const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== 'string') {
        reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
        return;
      }

      const [, base64] = result.split(',');
      resolve(base64 || '');
    };

    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
    reader.readAsDataURL(file);
  });
