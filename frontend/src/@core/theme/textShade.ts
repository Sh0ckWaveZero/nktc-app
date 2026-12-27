import type { Palette } from '@mui/material/styles';

type ColorWithText = Palette['primary'] & { text?: string };

/**
 * The shade of a palette colour that stays readable as text in the current mode, `main` when it has none.
 * In `sx` the same shade is the path `success.text`; this helper is for the places that read the theme in code.
 */
export const textShade = (
  palette: Palette,
  color: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info' | 'other',
) => (palette[color] as ColorWithText).text ?? palette[color].main;
