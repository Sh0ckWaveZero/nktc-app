import AdapterDateFns from '@midseelee/date-fns-buddhist-adapter';
import { format, getMonth, getYear, isValid, parse } from 'date-fns';

const BUDDHIST_ERA_OFFSET = 543;
const YEAR_DIGITS = /\d{4}/;

/**
 * The Buddhist adapter converts a typed year only in `dd/MM/yyyy`, and only when
 * it is above 543. The date field parses `dd MM yyyy` and reports every key press,
 * so 2569 was read digit by digit as another year and could not be typed.
 * This adapter keeps every year in the Buddhist era, both ways.
 */
class BuddhistDateAdapter extends AdapterDateFns {
  constructor(options: ConstructorParameters<typeof AdapterDateFns>[0]) {
    super(options);

    const parseOther = this.parse;
    const formatCompleteYear = this.formatByString;

    this.parse = (value: string, formatString: string) => {
      const buddhistYear = YEAR_DIGITS.exec(value)?.[0];
      if (!buddhistYear || !formatString.includes('yyyy')) return parseOther(value, formatString);

      // 2000 is a leap year, so 29 February survives until the real year is set.
      const date = parse(value.replace(YEAR_DIGITS, '2000'), formatString, new Date(), { locale: this.locale });
      if (!isValid(date)) return date;
      const month = getMonth(date);
      date.setFullYear(Number(buddhistYear) - BUDDHIST_ERA_OFFSET);
      return getMonth(date) === month ? date : new Date(NaN);
    };

    this.formatByString = (date: Date, formatString: string) => {
      const year = getYear(date);
      if (!isValid(date) || year >= 1000) return formatCompleteYear(date, formatString);
      const buddhistYear = String(year + BUDDHIST_ERA_OFFSET).padStart(4, '0');
      return format(date, formatString, { locale: this.locale }).replace(format(date, 'yyyy'), buddhistYear);
    };
  }
}

export default BuddhistDateAdapter;
