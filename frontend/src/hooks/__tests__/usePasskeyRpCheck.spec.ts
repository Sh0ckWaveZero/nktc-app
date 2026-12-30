import { describe, expect, it } from 'vitest';

import { isHostMatchingRpId } from '../usePasskeyRpCheck';

describe('isHostMatchingRpId', () => {
  it('matches exact hostname and subdomains case-insensitively', () => {
    expect(isHostMatchingRpId('app1.midseelee.com', 'app1.midseelee.com')).toBe(true);
    expect(isHostMatchingRpId('APP1.midseelee.com', 'midseelee.com')).toBe(true);
    expect(isHostMatchingRpId('localhost', 'localhost')).toBe(true);
  });

  it('rejects mismatched domains and lookalike suffixes', () => {
    expect(isHostMatchingRpId('app1.midseelee.com', 'localhost')).toBe(false);
    expect(isHostMatchingRpId('192.168.100.50', 'app1.midseelee.com')).toBe(false);
    expect(isHostMatchingRpId('evilmidseelee.com', 'midseelee.com')).toBe(false);
  });
});
