/**
 * "วันอังคารที่ 1 ธันวาคม พ.ศ. 2569" for the calendar day `toApiDate` sends.
 * Formatting that day in UTC gives the same text whatever time zone the code runs in.
 */
export const formatThaiFullDate = (date: Date): string => {
  const calendarDay = new Date(0);
  calendarDay.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());

  return calendarDay.toLocaleDateString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
};
