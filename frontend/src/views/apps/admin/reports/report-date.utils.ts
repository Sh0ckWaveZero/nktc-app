import { addDays, startOfWeek } from 'date-fns';

/** Monday to Friday of the week that contains `date`. */
export const getSchoolWeekRange = (date: Date) => {
  const startDate = startOfWeek(date, { weekStartsOn: 1 });

  return { startDate, endDate: addDays(startDate, 4) };
};

/** Reports can be opened from the start of last year up to today. */
export const getReportDateBounds = () => {
  const today = new Date();

  return { minDate: new Date(today.getFullYear() - 1, 0, 1), maxDate: today };
};
