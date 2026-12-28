import type { GoodnessSummaryRow } from '@/hooks/queries/useGoodness';

export const getGoodnessFullName = (row: GoodnessSummaryRow): string =>
  `${row.title}${row.firstName} ${row.lastName}`.trim();
