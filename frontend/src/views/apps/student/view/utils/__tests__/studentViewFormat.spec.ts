import { describe, expect, it } from 'vitest';

import type { StudentAccount } from '@/types/apps/studentTypes';

import {
  countLabel,
  formatAdvisorNames,
  formatBehaviorSummary,
  formatBirthDateThai,
  formatStudentAddress,
  formatValue,
  getAdvisorNames,
  getEmailHref,
  getPhoneHref,
  sumScores,
  toRecordList,
} from '../studentViewFormat';

const account: StudentAccount = {
  id: 'a1',
  title: 'นาย',
  firstName: 'สมชาย',
  lastName: 'ใจดี',
  idCard: '1234567890123',
  phone: '0800000000',
  avatar: null,
  birthDate: '2008-05-10',
  addressLine1: '1 ถนนใหญ่',
  subdistrict: 'ต.ในเมือง',
  district: 'อ.เมือง',
  province: 'จ.นครสวรรค์',
  postcode: '60000',
};

describe('formatAdvisorNames', () => {
  it('joins names from the new user.account shape', () => {
    expect(
      formatAdvisorNames([
        { id: 't1', user: { account: { title: 'นาย', firstName: 'สมชาย', lastName: 'ใจดี' } } },
        { id: 't2', user: { account: { title: 'นางสาว', firstName: 'สมศรี', lastName: 'รักเรียน' } } },
      ]),
    ).toBe('นายสมชาย ใจดี, นางสาวสมศรี รักเรียน');
  });

  it('renders a name without a title', () => {
    expect(formatAdvisorNames([{ id: 't1', user: { account: { firstName: 'สมชาย', lastName: 'ใจดี' } } }])).toBe(
      'สมชาย ใจดี',
    );
  });

  it('renders a single name only', () => {
    expect(formatAdvisorNames([{ id: 't1', user: { account: { firstName: 'สมศรี' } } }])).toBe('สมศรี');
  });

  it('reads the legacy account shape', () => {
    expect(formatAdvisorNames([{ account: { title: 'นาง', firstName: 'ใจดี', lastName: 'สายใย' } }])).toBe(
      'นางใจดี สายใย',
    );
  });

  it('skips entries without any name and returns a dash when nothing is left', () => {
    expect(formatAdvisorNames([{ id: 't1' }, { account: null }, { account: {} }])).toBe('-');
  });

  it('returns a dash for an empty list', () => {
    expect(formatAdvisorNames([])).toBe('-');
  });
});

describe('formatBirthDateThai', () => {
  it('returns a dash for null and undefined', () => {
    expect(formatBirthDateThai(null)).toBe('-');
    expect(formatBirthDateThai(undefined)).toBe('-');
  });

  it('returns a dash for an invalid string', () => {
    expect(formatBirthDateThai('not-a-date')).toBe('-');
  });

  it('formats a real date in Thai Buddhist year', () => {
    expect(formatBirthDateThai('2008-05-10T00:00:00')).toBe('10 พฤษภาคม 2551');
  });
});

describe('toRecordList', () => {
  it('returns the array as is', () => {
    const records = [{ id: 'r1' }, { id: 'r2' }];
    expect(toRecordList<{ id: string }>(records)).toEqual(records);
  });

  it('unwraps the data property', () => {
    const records = [{ id: 'r1' }];
    expect(toRecordList<{ id: string }>({ data: records })).toEqual(records);
  });

  it('returns an empty array for anything else', () => {
    expect(toRecordList<unknown>(undefined)).toEqual([]);
    expect(toRecordList<unknown>(null)).toEqual([]);
    expect(toRecordList<unknown>({})).toEqual([]);
    expect(toRecordList<unknown>('records')).toEqual([]);
    expect(toRecordList<unknown>(42)).toEqual([]);
  });
});

describe('formatStudentAddress', () => {
  it('joins the address parts on one line', () => {
    expect(formatStudentAddress(account)).toBe('1 ถนนใหญ่ ต.ในเมือง อ.เมือง จ.นครสวรรค์ 60000');
  });

  it('returns a dash when no address part exists', () => {
    expect(
      formatStudentAddress({
        ...account,
        addressLine1: null,
        subdistrict: null,
        district: null,
        province: null,
        postcode: null,
      }),
    ).toBe('-');
  });

  it('skips the missing parts', () => {
    expect(formatStudentAddress({ ...account, subdistrict: null, province: null, postcode: null })).toBe(
      '1 ถนนใหญ่ อ.เมือง',
    );
  });
});

describe('countLabel', () => {
  it('keeps the label alone when the count is zero', () => {
    expect(countLabel('บันทึกความดี', 0)).toBe('บันทึกความดี');
  });

  it('appends the count in parentheses', () => {
    expect(countLabel('บันทึกความดี', 4)).toBe('บันทึกความดี (4)');
  });
});

describe('formatValue', () => {
  it('returns a dash for null and undefined', () => {
    expect(formatValue(null)).toBe('-');
    expect(formatValue(undefined)).toBe('-');
  });

  it('returns a dash for a blank string', () => {
    expect(formatValue('   ')).toBe('-');
  });

  it('returns the trimmed value', () => {
    expect(formatValue(' ช่างยนต์ ')).toBe('ช่างยนต์');
  });
});

describe('getAdvisorNames', () => {
  it('returns non-empty formatted names as an array', () => {
    expect(
      getAdvisorNames([
        { id: 't1', user: { account: { title: 'นาย', firstName: 'สมชาย', lastName: 'ใจดี' } } },
        { id: 't2' },
        { id: 't3', user: { account: { title: 'นาง', firstName: 'สมศรี', lastName: 'มีสุข' } } },
      ]),
    ).toEqual(['นายสมชาย ใจดี', 'นางสมศรี มีสุข']);
  });
});

describe('getPhoneHref', () => {
  it('builds a tel link from digits and ignores blanks', () => {
    expect(getPhoneHref('080-000-0000')).toBe('tel:0800000000');
    expect(getPhoneHref('  ')).toBeNull();
    expect(getPhoneHref('-')).toBeNull();
    expect(getPhoneHref(null)).toBeNull();
  });
});

describe('getEmailHref', () => {
  it('builds a mailto link for valid emails and returns null otherwise', () => {
    expect(getEmailHref('s1@example.com')).toBe('mailto:s1@example.com');
    expect(getEmailHref('not-an-email')).toBeNull();
    expect(getEmailHref(undefined)).toBeNull();
  });
});

describe('sumScores and formatBehaviorSummary', () => {
  it('sums scores and formats count and signed total', () => {
    const records = [{ score: 5 }, { score: 10 }, { score: null }];
    expect(sumScores(records, (record) => record.score)).toBe(15);
    expect(formatBehaviorSummary(3, 15, '+')).toBe('3 รายการ คะแนนรวม +15 คะแนน');
    expect(formatBehaviorSummary(2, 5, '-')).toBe('2 รายการ คะแนนรวม -5 คะแนน');
    expect(formatBehaviorSummary(1, 0, '+')).toBe('1 รายการ คะแนนรวม 0 คะแนน');
    expect(formatBehaviorSummary(0, 0, '+')).toBeUndefined();
  });
});
