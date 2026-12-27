import type { PaletteMode } from '@mui/material';

export { COLOR_PRESETS, COLOR_PRESET_IDS, type ColorPresetId } from './tokens/colors';
export { isColorPresetId } from './tokens/colors';

export const CORNER_RADII = {
  small: { label: 'เหลี่ยม', surface: 4, control: 3 },
  medium: { label: 'ปกติ', surface: 8, control: 6 },
  large: { label: 'มน', surface: 14, control: 10 },
} as const;

export type CornerRadius = keyof typeof CORNER_RADII;

/** `system` follows the device and changes with it. */
export type ModePreference = PaletteMode | 'system';

export const isCornerRadius = (value: unknown): value is CornerRadius =>
  typeof value === 'string' && Object.hasOwn(CORNER_RADII, value);

export const isModePreference = (value: unknown): value is ModePreference =>
  value === 'light' || value === 'dark' || value === 'system';
