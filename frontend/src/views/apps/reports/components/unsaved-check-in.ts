import type { CheckInRow } from './CheckInStatusGrid';

/** True once a student who can still be changed has a status. */
export const hasUnsavedCheckIn = (rows: CheckInRow[], checkedIds: Record<string, ReadonlySet<string>>) =>
  rows.some(({ id, isLocked }) => !isLocked && Object.values(checkedIds).some((ids) => ids.has(id)));
