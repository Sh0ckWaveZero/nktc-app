import type { PaletteMode } from '@mui/material';

interface PresetShade {
  light: string;
  main: string;
  dark: string;
  /** Fades into `main` behind the text of the active menu item. */
  gradient: string;
  /** The shade for text on a light tint of `main`, when `main` itself is too pale for that. */
  text?: string;
}

interface ColorPreset {
  label: string;
  shades: Record<PaletteMode, PresetShade>;
}

/**
 * In light mode the colour is both text on light surfaces and a fill under white text, so it has to be dark.
 * In dark mode it stays bright, and text on a fill is dark. `__tests__/palette.spec.ts` checks the contrast of every preset.
 */
export const COLOR_PRESETS = {
  blue: {
    label: 'ฟ้า',
    shades: {
      light: { light: '#0F73C0', main: '#0A6DB9', dark: '#08599A', gradient: '#0F73C0', text: '#0965AC' },
      dark: { light: '#32BAFF', main: '#16B1FF', dark: '#139CE0', gradient: '#6ACDFF' },
    },
  },
  indigo: {
    label: 'คราม',
    shades: {
      light: { light: '#4F5BD5', main: '#4550C8', dark: '#3740A6', gradient: '#4F5BD5' },
      dark: { light: '#AAB4FF', main: '#97A3FF', dark: '#8490F0', gradient: '#BEC6FF' },
    },
  },
  purple: {
    label: 'ม่วง',
    shades: {
      light: { light: '#8145DB', main: '#7638D0', dark: '#5F2BAD', gradient: '#8145DB' },
      dark: { light: '#CBAAFF', main: '#BF97FF', dark: '#AC83EE', gradient: '#D8C0FF' },
    },
  },
  teal: {
    label: 'เขียวน้ำทะเล',
    shades: {
      light: { light: '#0B7A75', main: '#08706B', dark: '#065955', gradient: '#0B7A75' },
      dark: { light: '#4FD9CF', main: '#2CCDC2', dark: '#22B5AB', gradient: '#7DE6DE' },
    },
  },
  green: {
    label: 'เขียว',
    shades: {
      light: { light: '#2B7A3D', main: '#237034', dark: '#1A5827', gradient: '#2B7A3D' },
      dark: { light: '#7EDB93', main: '#66D17E', dark: '#51BA69', gradient: '#9DE6AD' },
    },
  },
  orange: {
    label: 'ส้ม',
    shades: {
      light: { light: '#B04C0B', main: '#A34407', dark: '#833605', gradient: '#B04C0B' },
      dark: { light: '#FFB27A', main: '#FFA260', dark: '#EB8D4B', gradient: '#FFC79F' },
    },
  },
  pink: {
    label: 'ชมพู',
    shades: {
      light: { light: '#C02E74', main: '#B32468', dark: '#901B53', gradient: '#C02E74' },
      dark: { light: '#FF9CC6', main: '#FF86B8', dark: '#EB70A3', gradient: '#FFB8D6' },
    },
  },
} as const satisfies Record<string, ColorPreset>;

export type ColorPresetId = keyof typeof COLOR_PRESETS;

export const COLOR_PRESET_IDS = Object.keys(COLOR_PRESETS) as ColorPresetId[];

/** Semantic colour source for the NKTC interface. Tune the cool neutral surfaces here. */
export const DESIGN_COLORS = {
  neutral: {
    light: {
      /** Behind the menu and around the page. */
      frame: '#ECF0F5',
      canvas: '#FAFBFD',
      surface: '#FFFFFF',
      surfaceRaised: '#FFFFFF',
      border: '#D5DCE5',
      borderStrong: '#C8D2DE',
      text: '#17212F',
      textSecondary: '#596779',
      textDisabled: '#8A96A5',
      tableHeader: '#F1F4F8',
    },
    dark: {
      frame: '#0B1118',
      canvas: '#111923',
      surface: '#192432',
      surfaceRaised: '#202D3C',
      border: '#2E3B4A',
      borderStrong: '#405062',
      text: '#E8EEF5',
      textSecondary: '#A9B6C5',
      textDisabled: '#748294',
      tableHeader: '#202D3C',
    },
  },
  status: {
    light: {
      success: '#25733A',
      error: '#B42332',
      warning: '#8A5100',
      info: '#1266A5',
      secondary: '#596779',
      other: '#7041A6',
    },
    dark: {
      success: '#70D48A',
      error: '#FF7A86',
      warning: '#FFC266',
      info: '#72C5FF',
      secondary: '#A9B6C5',
      other: '#C19AFF',
    },
  },
  statusFill: {
    light: {
      success: '#25733A',
      error: '#B42332',
      warning: '#8A5100',
      info: '#1266A5',
      secondary: '#596779',
      other: '#7041A6',
    },
    dark: {
      success: '#286B3A',
      error: '#9C2632',
      warning: '#805000',
      info: '#145E92',
      secondary: '#566577',
      other: '#67439B',
    },
  },
  /** Soft surface/foreground pairs shared by StatusBadge and MuiAlert. */
  softStatus: {
    success: { light: ['#ECFDF5', '#047857'], dark: ['#133D32', '#83E8BC'] },
    warning: { light: ['#FFF7ED', '#B45309'], dark: ['#402D19', '#FFD08C'] },
    error: { light: ['#FFF1F2', '#BE123C'], dark: ['#48232D', '#FDA4AF'] },
    info: { light: ['#EFF6FF', '#1D4ED8'], dark: ['#183353', '#A6D1FF'] },
    primary: { light: ['#EAF4FF', '#075DA4'], dark: ['#143957', '#ACDCFF'] },
    secondary: { light: ['#F5F3FF', '#6D28D9'], dark: ['#352953', '#D6BCFF'] },
    neutral: { light: ['#F1F5F9', '#475569'], dark: ['#303A49', '#D0DAE7'] },
  },
  /** Brand gear accent used in the college emblem and matching illustrations. */
  brandAccent: '#FF9800',
  fixed: {
    white: '#FFFFFF',
    black: '#000000',
    grey: {
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#EEEEEE',
      300: '#E0E0E0',
      400: '#BDBDBD',
      500: '#9E9E9E',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121',
      A100: '#D5D5D5',
      A200: '#AAAAAA',
      A400: '#616161',
      A700: '#303030',
    },
  },
} as const;

export const isColorPresetId = (value: unknown): value is ColorPresetId =>
  typeof value === 'string' && Object.hasOwn(COLOR_PRESETS, value);
