import { format } from 'date-fns';

export const CONTENT_GRID_SX = {
  display: 'grid',
  alignItems: 'start',
  gap: { xs: 4, md: 6 },
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 320px' },
} as const;

export const toDateKey = (date: Date) => format(date, 'yyyy-MM-dd');
