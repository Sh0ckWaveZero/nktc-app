import type { Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';

// Settings that only differ by mode, in the same shape the app stores per user
export const themeSettings = (mode: Settings['mode']): Settings => ({
  themeColor: 'primary',
  mode,
  direction: 'ltr',
  appBarBlur: false,
  navCollapsed: false,
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: DEFAULT_FONT_SCALE,
  skin: 'default',
});
