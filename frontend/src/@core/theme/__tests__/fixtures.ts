import createAppTheme from '@/@core/theme/createAppTheme';
import type { Settings } from '@/@core/context/settingsContext';
import type { ColorPresetId } from '@/@core/theme/appearance';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';

// Settings that only differ by mode, in the same shape the app stores per user
export const themeSettings = (mode: Settings['mode'], colorPreset: ColorPresetId = 'blue'): Settings => ({
  themeColor: 'primary',
  mode,
  modePreference: mode,
  colorPreset,
  cornerRadius: 'medium',
  direction: 'ltr',
  appBarBlur: false,
  navCollapsed: false,
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: DEFAULT_FONT_SCALE,
  fontFamily: 'system',
  skin: 'default',
});

/** The app's own theme, for components that use colours a bare MUI theme does not have. */
export const appTheme = createAppTheme(themeSettings('light'));
