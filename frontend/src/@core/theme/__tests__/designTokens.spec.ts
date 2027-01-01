import { describe, expect, it } from 'vitest';
import createAppTheme from '../createAppTheme';
import { APP_BAR_HEIGHT, CONTROL_DENSITY, TYPE_SCALE } from '../tokens';
import { themeSettings } from './fixtures';

describe('compact typography and field tokens', () => {
  it('uses the shared compact app bar height on desktop and mobile', () => {
    const theme = createAppTheme(themeSettings('light'));

    expect(theme.mixins.toolbar.minHeight).toBe(APP_BAR_HEIGHT.desktop);
    expect(APP_BAR_HEIGHT.mobile).toBe(48);
  });

  it('keeps the 100% base type scale compact and readable', () => {
    const theme = createAppTheme(themeSettings('light'));

    expect(theme.typography.body1.fontSize).toBe(TYPE_SCALE.body.size);
    expect(theme.typography.body2.fontSize).toBe(TYPE_SCALE.label.size);
    expect(theme.typography.caption.fontSize).toBe(TYPE_SCALE.caption.size);
  });

  it('sets regular, compact, and mobile control heights from one source', () => {
    const theme = createAppTheme(themeSettings('light'));
    const root = theme.components?.MuiOutlinedInput?.styleOverrides?.root as Record<string, unknown>;
    const mobileBreakpoint = theme.breakpoints.down('sm');

    expect(root).toMatchObject({
      minHeight: CONTROL_DENSITY.field.regular,
      [mobileBreakpoint]: { minHeight: CONTROL_DENSITY.field.mobile },
      '&.MuiInputBase-sizeSmall': {
        minHeight: CONTROL_DENSITY.field.compact,
        [mobileBreakpoint]: { minHeight: CONTROL_DENSITY.field.mobile },
      },
    });
  });

  it('keeps shared table rows and headers compact', () => {
    const theme = createAppTheme(themeSettings('light'));
    const components = theme.components as Record<string, { defaultProps?: Record<string, unknown> } | undefined>;

    expect(components.MuiDataGrid?.defaultProps?.rowHeight).toBe(CONTROL_DENSITY.table.row);
    expect(components.MuiDataGrid?.defaultProps?.headerHeight).toBe(CONTROL_DENSITY.table.header);
  });
});
