import { formatShortDateThai, formatTimeThai, toApiDate } from '@/utils/datetime';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Names the last two days, so recent entries are found without reading dates. */
export const formatLogDay = (value: Date | string, now: Date = new Date()): string => {
  const day = toApiDate(value);
  if (day === toApiDate(now)) return 'วันนี้';
  if (day === toApiDate(new Date(now.getTime() - DAY_MS))) return 'เมื่อวาน';

  return formatShortDateThai(value);
};

export const formatLogTime = (value: Date | string): string => `${formatTimeThai(value)} น.`;

/** The server stores "unknown" when the request came without an address. */
export const formatAddress = (address?: string | null): string => (address && address !== 'unknown' ? address : '-');
