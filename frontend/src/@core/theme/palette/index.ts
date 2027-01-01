// ** Type Imports
import { PaletteMode } from '@mui/material';
import { Skin, ThemeColor } from '@/@core/layouts/types';
import { COLOR_PRESETS, type ColorPresetId } from '@/@core/theme/appearance';
import { DESIGN_COLORS } from '@/@core/theme/tokens';

/**
 * The shade of each status colour that stays readable as text on `background.paper`, `background.default`
 * and on a light tint of the colour itself (≥ 4.5:1, checked in `__tests__/palette.spec.ts`).
 * `main` is too pale for text in light mode, and `dark` too dim in dark mode. Components use it as `success.text`.
 */
const TEXT_SHADES = DESIGN_COLORS.status;

/** The report that goes to the printer is always on white paper, whatever mode the screen is in. */
export const PRINT_TEXT_SHADES = TEXT_SHADES.light;

const DefaultPalette = (mode: PaletteMode, skin: Skin, themeColor: ThemeColor, colorPreset: ColorPresetId) => {
  // ** Vars
  const preset = COLOR_PRESETS[colorPreset].shades[mode];
  const toRgb = (hex: string) =>
    hex
      .slice(1)
      .match(/.{2}/g)
      ?.map((channel) => Number.parseInt(channel, 16))
      .join(', ') ?? '23, 33, 47';
  const lightColor = toRgb(DESIGN_COLORS.neutral.light.text);
  const darkColor = toRgb(DESIGN_COLORS.neutral.dark.text);
  const mainColor = mode === 'light' ? lightColor : darkColor;

  const primaryGradient = () => {
    if (themeColor === 'primary') {
      return preset.gradient;
    } else if (themeColor === 'secondary') {
      return DESIGN_COLORS.neutral[mode].textSecondary;
    } else if (themeColor === 'success') {
      return DESIGN_COLORS.status[mode].success;
    } else if (themeColor === 'error') {
      return DESIGN_COLORS.status[mode].error;
    } else if (themeColor === 'warning') {
      return DESIGN_COLORS.status[mode].warning;
    } else {
      return DESIGN_COLORS.status[mode].info;
    }
  };

  const defaultBgColor = () => {
    if (skin === 'bordered' && mode === 'light') {
      return DESIGN_COLORS.neutral.light.canvas;
    } else if (skin === 'bordered' && mode === 'dark') {
      return DESIGN_COLORS.neutral.dark.canvas;
    } else if (mode === 'light') {
      return DESIGN_COLORS.neutral.light.canvas;
    } else return DESIGN_COLORS.neutral.dark.canvas;
  };

  return {
    customColors: {
      dark: darkColor,
      main: mainColor,
      light: lightColor,
      darkBg: DESIGN_COLORS.neutral.dark.canvas,
      lightBg: DESIGN_COLORS.neutral.light.canvas,
      primaryGradient: primaryGradient(),
      bodyBg: DESIGN_COLORS.neutral[mode].canvas, // Same as palette.background.default but doesn't consider bordered skin
      frameBg: DESIGN_COLORS.neutral[mode].frame,
      tableHeaderBg: DESIGN_COLORS.neutral[mode].tableHeader,
      headerText: DESIGN_COLORS.neutral[mode].textSecondary, // Header subtitle text color
    },
    common: {
      black: DESIGN_COLORS.fixed.black,
      white: DESIGN_COLORS.fixed.white,
    },
    mode: mode,
    primary: {
      light: preset.light,
      main: preset.main,
      dark: preset.dark,
      contrastText: mode === 'light' ? DESIGN_COLORS.fixed.white : DESIGN_COLORS.neutral.dark.canvas,
      text: ('text' in preset ? preset.text : undefined) ?? preset.main,
    },
    secondary: {
      light: DESIGN_COLORS.statusFill[mode].secondary,
      main: DESIGN_COLORS.statusFill[mode].secondary,
      dark: DESIGN_COLORS.statusFill[mode].secondary,
      contrastText: DESIGN_COLORS.fixed.white,
      text: TEXT_SHADES[mode].secondary,
    },
    success: {
      light: DESIGN_COLORS.statusFill[mode].success,
      main: DESIGN_COLORS.statusFill[mode].success,
      dark: DESIGN_COLORS.statusFill[mode].success,
      contrastText: DESIGN_COLORS.fixed.white,
      text: TEXT_SHADES[mode].success,
    },
    error: {
      light: DESIGN_COLORS.statusFill[mode].error,
      main: DESIGN_COLORS.statusFill[mode].error,
      dark: DESIGN_COLORS.statusFill[mode].error,
      contrastText: DESIGN_COLORS.fixed.white,
      text: TEXT_SHADES[mode].error,
    },
    warning: {
      light: DESIGN_COLORS.statusFill[mode].warning,
      main: DESIGN_COLORS.statusFill[mode].warning,
      dark: DESIGN_COLORS.statusFill[mode].warning,
      contrastText: DESIGN_COLORS.fixed.white,
      text: TEXT_SHADES[mode].warning,
    },
    info: {
      light: DESIGN_COLORS.statusFill[mode].info,
      main: DESIGN_COLORS.statusFill[mode].info,
      dark: DESIGN_COLORS.statusFill[mode].info,
      contrastText: DESIGN_COLORS.fixed.white,
      text: TEXT_SHADES[mode].info,
    },
    other: {
      light: DESIGN_COLORS.statusFill[mode].other,
      main: DESIGN_COLORS.statusFill[mode].other,
      dark: DESIGN_COLORS.statusFill[mode].other,
      contrastText: DESIGN_COLORS.fixed.white,
      text: TEXT_SHADES[mode].other,
    },
    grey: DESIGN_COLORS.fixed.grey,
    text: {
      primary: DESIGN_COLORS.neutral[mode].text,
      secondary: DESIGN_COLORS.neutral[mode].textSecondary,
      disabled: DESIGN_COLORS.neutral[mode].textDisabled,
    },
    divider: DESIGN_COLORS.neutral[mode].border,
    background: {
      paper: DESIGN_COLORS.neutral[mode].surface,
      default: defaultBgColor(),
    },
    action: {
      active: `rgba(${mainColor}, 0.65)`,
      hover: `rgba(${mainColor}, 0.08)`,
      selected: `rgba(${mainColor}, 0.12)`,
      disabled: `rgba(${mainColor}, 0.35)`,
      disabledBackground: `rgba(${mainColor}, 0.22)`,
      focus: `rgba(${mainColor}, 0.15)`,
    },
  };
};

export default DefaultPalette;
