import { ThemeColor } from '@/@core/layouts/types';

export const USER_STATUS_COLORS: Record<string, ThemeColor> = {
  active: 'success',
  pending: 'warning',
  inactive: 'secondary',
  true: 'success',
  false: 'secondary',
};

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50];
export const ITEMS_PER_PAGE = 10;
/** เวลาที่รอให้ผู้ใช้หยุดพิมพ์ก่อนส่งคำค้นหาไปที่ server */
export const SEARCH_DEBOUNCE_MS = 300;

export const JOB_TITLES = [
  'ผู้อำนวยการ',
  'รองผู้อำนวยการ',
  'ข้าราชการ',
  'พนักงานราชการ',
  'ครูอัตราจ้าง',
  'เจ้าหน้าที่ธุรการ',
  'นักการภารโรง',
  'ลูกจ้างประจำ',
  'อื่น ๆ',
] as const;

export const STATUS_OPTIONS = [
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
] as const;
