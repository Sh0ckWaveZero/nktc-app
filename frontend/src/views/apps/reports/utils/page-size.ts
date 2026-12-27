export const PAGE_SIZE_OPTIONS = [5, 10, 25, 50, 100];

/** The smallest offered page size that fits `count`, or the largest one. */
export const fitPageSize = (count: number) => PAGE_SIZE_OPTIONS.find((size) => size >= count) ?? 100;
