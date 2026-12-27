const TIME_ZONE = 'Asia/Bangkok';

const dateTimeFormatter = new Intl.DateTimeFormat('th-TH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: TIME_ZONE,
});
const shortDateFormatter = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeZone: TIME_ZONE });
const weekdayFormatter = new Intl.DateTimeFormat('th-TH', { weekday: 'long', timeZone: TIME_ZONE });
const chartDateFormatter = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', timeZone: TIME_ZONE });

export const formatThaiDateTime = (value: string | null) => (value ? dateTimeFormatter.format(new Date(value)) : '-');

export const formatThaiShortDate = (value: string) => shortDateFormatter.format(new Date(value));

export const formatThaiWeekday = (value: string) => weekdayFormatter.format(new Date(value));

export const formatChartDate = (value: string) => chartDateFormatter.format(new Date(value));
