import { describe, expect, it } from 'vitest';
import createAppTheme from '../createAppTheme';
import { themeSettings } from './fixtures';

const PHONE = '@media (max-width:767.95px)';

type CardComponent = 'MuiCardContent' | 'MuiCardActions';

const rootOverrides = (theme: ReturnType<typeof createAppTheme>, component: CardComponent): Record<string, unknown> => {
  const styleOverrides = theme.components?.[component]?.styleOverrides as { root?: Record<string, unknown> } | undefined;

  return styleOverrides?.root ?? {};
};

describe.each(['light', 'dark'] as const)('createAppTheme breakpoints in %s mode', mode => {
  it('gives the published theme working breakpoint helpers with the app values', () => {
    const theme = createAppTheme(themeSettings(mode));

    expect(typeof theme.breakpoints.down).toBe('function');
    expect(theme.breakpoints.values).toEqual({ xs: 0, sm: 768, md: 992, lg: 1200, xl: 1920 });
    expect(theme.breakpoints.down('sm')).toBe(PHONE);
  });

  it('keeps the phone rules of the card overrides that are evaluated before the final theme exists', () => {
    const theme = createAppTheme(themeSettings(mode));
    const content = rootOverrides(theme, 'MuiCardContent');
    const actions = rootOverrides(theme, 'MuiCardActions');

    expect(content[PHONE]).toEqual({ padding: '1rem' });
    expect(actions[PHONE]).toEqual({ padding: '0.75rem 1rem' });
    expect(actions.padding).toBe('1.25rem');
  });
});
