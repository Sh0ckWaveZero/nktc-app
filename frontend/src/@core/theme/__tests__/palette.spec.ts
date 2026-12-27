import { createTheme } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';
import type { PaletteMode } from '@mui/material';
import input from '../overrides/input';
import palette, { PRINT_TEXT_SHADES } from '../palette';
import { textShade } from '../textShade';
import themeOptions from '../ThemeOptions';
import { themeSettings } from './fixtures';
import { COLOR_PRESET_IDS, type ColorPresetId } from '@/@core/theme/appearance';

// WCAG 2.2 AA: 4.5:1 for text, 3:1 for the part of a control that shows where it is
const TEXT_CONTRAST = 4.5;
const CONTROL_CONTRAST = 3;

type Rgb = [red: number, green: number, blue: number];

const toLinear = (value: number) => {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
};
const luminance = ([red, green, blue]: Rgb) =>
  0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);
const contrast = (first: Rgb, second: Rgb) => {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};
const hexToRgb = (hex: string): Rgb => {
  // Expands the shorthand form (#FFF) so both spellings of a colour read the same
  const value = hex.length === 4 ? [...hex.slice(1)].map((digit) => digit + digit).join('') : hex.slice(1);
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
};
// Reads the numbers of an `r, g, b` or `rgba(r, g, b, a)` string
const numbersOf = (color: string) => (color.match(/[\d.]+/g) ?? []).map(Number);
const blend = (foreground: Rgb, alpha: number, background: Rgb): Rgb => [
  alpha * foreground[0] + (1 - alpha) * background[0],
  alpha * foreground[1] + (1 - alpha) * background[1],
  alpha * foreground[2] + (1 - alpha) * background[2],
];

const IDLE_OUTLINE_RULE = '& .MuiOutlinedInput-notchedOutline';
const HOVER_OUTLINE_RULE = '&:hover:not(.Mui-focused):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline';

// The theme the app builds, after the user options are merged, so a palette duplicated there cannot drift from the core one unnoticed
const themeFor = (mode: PaletteMode, colorPreset?: ColorPresetId) =>
  createTheme(themeOptions(themeSettings(mode, colorPreset)));

const primaryFills = (colors: ReturnType<typeof themeFor>['palette']) =>
  [colors.primary.main, colors.primary.light, colors.primary.dark, colors.customColors.primaryGradient].map(hexToRgb);

const everyPreset = (['light', 'dark'] as const).flatMap((mode) =>
  COLOR_PRESET_IDS.map((colorPreset) => ({ mode, colorPreset })),
);

describe.each(everyPreset)('$colorPreset in $mode mode', ({ mode, colorPreset }) => {
  const { palette: colors } = themeFor(mode, colorPreset);

  it('keeps primary readable as text on every surface', () => {
    const primary = hexToRgb(colors.primary.main);
    const surfaces = [colors.background.paper, colors.background.default].map(hexToRgb);

    for (const surface of surfaces) expect(contrast(primary, surface)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it('keeps the text drawn on every primary fill readable', () => {
    const text = hexToRgb(colors.primary.contrastText);

    for (const fill of primaryFills(colors)) expect(contrast(text, fill)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
});

// A light avatar or chip paints a 12% tint of `main` under the `text` shade of the same colour
const TINT_ALPHA = 0.12;
const TEXT_COLORS = ['primary', 'secondary', 'success', 'error', 'warning', 'info', 'other'] as const;

describe.each<PaletteMode>(['light', 'dark'])('%s status text', (mode) => {
  const { palette: colors } = themeFor(mode);

  it('keeps text on every status fill readable', () => {
    for (const name of ['secondary', 'success', 'error', 'warning', 'info', 'other'] as const) {
      const fill = hexToRgb(colors[name].main);
      const text = hexToRgb(colors[name].contrastText);
      expect(contrast(text, fill), `${name} text on fill`).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    }
  });

  describe.each(TEXT_COLORS)('%s.text', (name) => {
    it('is readable on both surfaces and on its own light tint', () => {
      const text = hexToRgb(textShade(colors, name));
      const tint = blend(hexToRgb(colors[name].main), TINT_ALPHA, hexToRgb(colors.background.paper));

      for (const surface of [colors.background.paper, colors.background.default].map(hexToRgb)) {
        expect(contrast(text, surface)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
      }
      expect(contrast(text, tint)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    });
  });
});

describe('the report sent to the printer', () => {
  it('keeps every status figure readable on white paper', () => {
    for (const shade of Object.values(PRINT_TEXT_SHADES)) {
      expect(contrast(hexToRgb(shade), [255, 255, 255])).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    }
  });
});

describe.each<PaletteMode>(['light', 'dark'])('%s palette', (mode) => {
  const { palette: colors } = themeFor(mode);
  const paper = hexToRgb(colors.background.paper);

  it('keeps primary readable as text on every light surface', () => {
    const primary = hexToRgb(colors.primary.main);
    const surfaces = [
      paper,
      hexToRgb(colors.background.default),
      hexToRgb(palette(mode, 'bordered', 'primary', 'blue').background.default),
    ];

    for (const surface of surfaces) expect(contrast(primary, surface)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it('keeps the input outline visible against a card when idle and on hover', () => {
    const outlineRules = input(themeFor(mode)).MuiOutlinedInput.styleOverrides.root;
    const [red = 0, green = 0, blue = 0] = numbersOf(colors.customColors.main);
    const outline: Rgb = [red, green, blue];

    for (const { borderColor } of [outlineRules[IDLE_OUTLINE_RULE], outlineRules[HOVER_OUTLINE_RULE]]) {
      const [outlineAlpha = 1] = numbersOf(borderColor).slice(3);
      expect(contrast(blend(outline, outlineAlpha, paper), paper)).toBeGreaterThanOrEqual(CONTROL_CONTRAST);
    }
  });
});
