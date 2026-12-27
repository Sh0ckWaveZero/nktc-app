// ** MUI Theme Provider
import { deepmerge } from '@mui/utils';
import { ThemeOptions } from '@mui/material';

// ** User Theme Options
import UserThemeOptions from '@/layouts/UserThemeOptions';

// ** Type Import
import { Settings } from '@/@core/context/settingsContext';

// ** Theme Override Imports
import palette from './palette';
import spacing from './spacing';
import shadows from './shadows';
import breakpoints from './breakpoints';
import { CORNER_RADII } from './appearance';
import { APP_BAR_HEIGHT, FONT_STACKS } from './tokens';

const themeOptions = (settings: Settings): ThemeOptions => {
  // ** Vars
  const { skin, mode, direction, themeColor, colorPreset, cornerRadius } = settings;

  // ** Create New object before removing user component overrides and typography objects from userThemeOptions
  const userThemeConfig: any = Object.assign({}, UserThemeOptions());


  // ** Remove component overrides and typography objects from userThemeOptions
  delete userThemeConfig.components;
  delete userThemeConfig.typography;

  const mergedThemeConfig = deepmerge(
    {
      direction,
      palette: palette(mode, skin, themeColor, colorPreset),
      typography: {
        fontFamily: FONT_STACKS.app,
      },
      shadows: shadows(mode),
      ...spacing,
      breakpoints: breakpoints(),
      shape: {
        borderRadius: CORNER_RADII[cornerRadius].surface,
      },
      mixins: {
        toolbar: {
          minHeight: APP_BAR_HEIGHT.desktop,
        },
      },
    },
    userThemeConfig,
  );

  return deepmerge(mergedThemeConfig, {
    palette: {
      primary: {
        ...mergedThemeConfig.palette[themeColor],
      },
    },
  });
};

export default themeOptions;
