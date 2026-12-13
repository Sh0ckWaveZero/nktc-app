import { describe, expect, it } from 'vitest';
import { toStaticsPathIfAbsolute } from '../useImageQuery';

describe('toStaticsPathIfAbsolute', () => {
  it('keeps only the /statics path of a legacy absolute URL', () => {
    expect(
      toStaticsPathIfAbsolute('https://api.nktc-stu.com/statics/goodness-individual/images/e131d57d.webp'),
    ).toBe('/statics/goodness-individual/images/e131d57d.webp');
  });

  it('leaves absolute URLs outside /statics unchanged so they stay blocked', () => {
    expect(toStaticsPathIfAbsolute('https://evil.example.com/x.png')).toBe('https://evil.example.com/x.png');
  });

  it.each(['/statics/avatars/a.webp', 'data:image/png;base64,AAAA', '/images/avatars/1.png', ''])(
    'leaves non-absolute value %s unchanged',
    (value) => {
      expect(toStaticsPathIfAbsolute(value)).toBe(value);
    },
  );
});
