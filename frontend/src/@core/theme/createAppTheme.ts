import { deepmerge } from '@mui/utils';
import { createBreakpoints } from '@mui/system';
import { Theme, createTheme, responsiveFontSizes } from '@mui/material/styles';
import { thTH } from '@mui/material/locale';

// ** Type Imports
import { Settings } from '@/@core/context/settingsContext';

// ** Theme Config
import themeConfig from '@/configs/themeConfig';

// ** Theme Override Imports
import overrides from './overrides';
import typography from './typography';

// ** Theme
import themeOptions from './ThemeOptions';
import UserThemeOptions from '@/layouts/UserThemeOptions';
import { FONT_STACKS } from './tokens';

/**
 * สร้าง theme ของแอปจาก settings ของผู้ใช้ ใช้ร่วมกันทั้งใน `ThemeComponent` และใน test
 * เพื่อให้ test เห็น theme ชุดเดียวกับที่ผู้ใช้เห็นจริง (รวม CSS variables ที่ MUI ประกอบให้)
 */
const createAppTheme = (settings: Settings): Theme => {
  // ** Merged ThemeOptions of Core and User
  const coreThemeConfig = themeOptions(settings);

  // ** Pass ThemeOptions to CreateTheme Function to create partial theme without component overrides
  const partialTheme = createTheme({
    cssVariables: {
      colorSchemeSelector: 'class',
    },
    colorSchemes: {
      light: themeOptions({ ...settings, mode: 'light' }),
      dark: themeOptions({ ...settings, mode: 'dark' }),
    },
    defaultColorScheme: settings.mode,
    ...coreThemeConfig,
  });

  // With color schemes, `createTheme` copies the raw options of the default scheme onto the theme it returns, so the
  // partial theme's `breakpoints` only holds `values`. The helpers only exist on the theme the second call returns,
  // which is too late for the overrides evaluated as an argument of that call.
  const overridesTheme: Theme = {
    ...partialTheme,
    breakpoints: createBreakpoints({ values: partialTheme.breakpoints.values }),
  };

  // ** Deep Merge Component overrides of core and user
  const mergeComponentOverrides = (theme: Theme) =>
    deepmerge({ ...overrides(theme, settings) }, UserThemeOptions()?.components);

  // ** Deep Merge Typography of core and user
  const mergeTypography = (theme: Theme) => deepmerge(typography(theme), UserThemeOptions()?.typography);

  // ** Continue theme creation and pass merged component overrides to CreateTheme function
  let theme = createTheme(
    partialTheme,
    {
      components: { ...mergeComponentOverrides(overridesTheme) },
      typography: {
        ...mergeTypography(partialTheme),
        fontFamily: FONT_STACKS.app,
      },
    },
    thTH,
  );

  // ** Set responsive font sizes to true
  if (themeConfig.responsiveFontSizes) {
    theme = responsiveFontSizes(theme);
  }

  return theme;
};

export default createAppTheme;
