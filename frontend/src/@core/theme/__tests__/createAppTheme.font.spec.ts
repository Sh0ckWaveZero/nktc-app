import { describe, expect, it } from 'vitest';
import createAppTheme from '../createAppTheme';
import { FONT_STACKS, isBundledFontFamily } from '../tokens';
import { themeSettings } from './fixtures';

describe('createAppTheme branding font', () => {
  it('uses one runtime font variable for every MUI text role', () => {
    const theme = createAppTheme(themeSettings('light'));
    const roles = ['metric', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle1', 'subtitle2', 'body1', 'body2', 'button', 'caption', 'overline'] as const;

    expect(theme.typography.fontFamily).toBe(FONT_STACKS.app);
    expect(roles.map((role) => theme.typography[role].fontFamily)).toEqual(roles.map(() => FONT_STACKS.app));
  });

  it('resolves each published family for the shared runtime variable', () => {
    expect(FONT_STACKS.for('Kanit')).toContain('var(--font-kanit)');
    expect(FONT_STACKS.for('Anuphan')).toContain('"Anuphan"');
    expect(FONT_STACKS.for('OpenEkkamai')).toBe('var(--font-open-ekkamai), "OpenEkkamai", sans-serif');
    expect(isBundledFontFamily('OpenEkkamai')).toBe(true);
    expect(isBundledFontFamily('Anuphan')).toBe(false);
  });
});
