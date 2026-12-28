/** ไม่ได้เลือกค่าใดเลยคือไม่กรอง จึงผ่านทุกแถว */
export const matchesFacet = <T extends string>(selected: readonly T[], value: T | null | undefined): boolean =>
  selected.length === 0 || (value != null && selected.includes(value));
