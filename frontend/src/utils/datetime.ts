/**
 * Date Format Options Type
 */
export type DateFormatOptions = Intl.DateTimeFormatOptions;

const THAI_MONTH_FORMAT = new Intl.DateTimeFormat('th-TH', { month: 'long' });
const BUDDHIST_YEAR_FORMAT = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', { year: 'numeric' });

/**
 * Format date using Intl.DateTimeFormat with Thai Buddhist calendar (พ.ศ.)
 * @param date - Date object, string, or number timestamp
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted date string in Thai
 *
 * @example
 * formatDateThai(new Date(), { dateStyle: 'full' })
 * // "วันพฤหัสบดีที่ 17 ตุลาคม พ.ศ. 2568"
 *
 * formatDateThai(new Date(), { year: 'numeric', month: 'long', day: 'numeric' })
 * // "17 ตุลาคม 2568"
 */
export function formatDateThai(
  date: Date | string | number,
  options: DateFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' },
): string {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return new Intl.DateTimeFormat('th-TH-u-ca-buddhist', options).format(dateObj);
}

/**
 * Format date with short format (DD/MM/YYYY in Buddhist year)
 * @example formatShortDateThai(new Date()) // "17/10/2568"
 */
export function formatShortDateThai(date: Date | string | number): string {
  return formatDateThai(date, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

/**
 * Format date with long format (Thai full date)
 * @example formatLongDateThai(new Date()) // "17 ตุลาคม 2568"
 */
export function formatLongDateThai(date: Date | string | number): string {
  return formatDateThai(date, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format date with full format including day name
 * @example formatFullDateThai(new Date()) // "วันพฤหัสบดีที่ 17 ตุลาคม พ.ศ. 2568"
 */
export function formatFullDateThai(date: Date | string | number): string {
  return formatDateThai(date, {
    dateStyle: 'full',
  });
}

/**
 * Format time in Thai format
 * @example formatTimeThai(new Date()) // "14:30:45"
 */
export function formatTimeThai(date: Date | string | number, includeSeconds: boolean = false): string {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return new Intl.DateTimeFormat('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds && { second: '2-digit' }),
    hour12: false,
  }).format(dateObj);
}

/**
 * Get Thai month name
 * @example getThaiMonthName(new Date()) // "ตุลาคม"
 */
export function getThaiMonthName(date: Date | string | number): string {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return THAI_MONTH_FORMAT.format(dateObj);
}

/**
 * Get Buddhist year (พ.ศ.)
 * @example getBuddhistYear(new Date()) // "2568"
 */
export function getBuddhistYear(date: Date | string | number): string {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return BUDDHIST_YEAR_FORMAT.format(dateObj);
}

/**
 * Format date as YYYY-MM-DD for API query parameters (local time, not UTC)
 * ใช้สำหรับส่ง date ไปกับ API เท่านั้น ไม่ใช่สำหรับแสดงผล
 *
 * @example
 * toApiDate(new Date())       // "2026-04-06"
 * toApiDate("2026-04-06T03:01:31.593Z") // "2026-04-06"
 */
export function toApiDate(date: Date | string | number = new Date()): string {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
