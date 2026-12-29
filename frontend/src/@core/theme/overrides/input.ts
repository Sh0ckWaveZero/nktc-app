import { Theme } from '@mui/material/styles';
import { CONTROL_DENSITY, FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

// The idle outline stays visible when it is the only thing marking a field's bounds (WCAG 1.4.11).
export const OUTLINE_ALPHA = { light: 0.6, dark: 0.45 } as const;
const OUTLINE_HOVER_ALPHA_BUMP = 0.1;

// MUI places the resting label for its own 56px/40px fields, so it has to be re-centred for the CONTROL_DENSITY heights.
const restingLabelTransform = (fieldHeight: number) => `translate(14px, calc((${fieldHeight}px - 1lh) / 2)) scale(1)`;
// A multiline label lines up with the first row of text, which keeps MUI's padding.
const RESTING_LABEL = '&.MuiInputLabel-outlined:not(.MuiInputLabel-shrink):not(:has(+ .MuiInputBase-multiline))';

const input = (theme: Theme) => {
  const outlineAlpha = OUTLINE_ALPHA[theme.palette.mode];
  const outlineHoverAlpha = outlineAlpha + OUTLINE_HOVER_ALPHA_BUMP;
  const mobileDensity = {
    [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.field.mobile },
  };
  const inputTypography = {
    fontFamily: theme.typography.fontFamily,
    fontSize: TYPE_SCALE.body.size,
    lineHeight: TYPE_SCALE.body.lineHeight,
    fontWeight: FONT_WEIGHTS.regular,
    [theme.breakpoints.down('sm')]: { fontSize: '1rem' },
  };

  return {
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: TYPE_SCALE.label.size,
          lineHeight: TYPE_SCALE.label.lineHeight,
          [RESTING_LABEL]: {
            transform: restingLabelTransform(CONTROL_DENSITY.field.regular),
            '&.MuiInputLabel-sizeSmall': { transform: restingLabelTransform(CONTROL_DENSITY.field.compact) },
            [theme.breakpoints.down('sm')]: {
              '&, &.MuiInputLabel-sizeSmall': { transform: restingLabelTransform(CONTROL_DENSITY.field.mobile) },
            },
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontFamily: theme.typography.fontFamily,
          fontSize: TYPE_SCALE.caption.size,
          lineHeight: TYPE_SCALE.caption.lineHeight,
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          minHeight: CONTROL_DENSITY.field.regular,
          fontFamily: theme.typography.fontFamily,
          fontSize: TYPE_SCALE.body.size,
          lineHeight: TYPE_SCALE.body.lineHeight,
          '&.MuiInputBase-multiline': { alignItems: 'flex-start' },
          '&.MuiInputBase-sizeSmall': {
            minHeight: CONTROL_DENSITY.field.compact,
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.field.mobile },
          },
          ...mobileDensity,
        },
        input: {
          ...inputTypography,
          boxSizing: 'border-box',
          paddingBlock: 0,
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        root: {
          '&:before': { borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineAlpha})` },
          '&:hover:not(.Mui-disabled):before': { borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineHoverAlpha})` },
          '&.Mui-disabled:before': { borderBottomStyle: 'solid' },
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          borderRadius: SHAPE_TOKENS.control,
          minHeight: CONTROL_DENSITY.field.regular,
          backgroundColor: `rgba(${theme.palette.customColors.main}, 0.04)`,
          '&.MuiInputBase-sizeSmall': {
            minHeight: CONTROL_DENSITY.field.compact,
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.field.mobile },
          },
          '&.MuiInputBase-multiline': { alignItems: 'flex-start' },
          ...mobileDensity,
          '&:hover:not(.Mui-disabled)': { backgroundColor: `rgba(${theme.palette.customColors.main}, 0.08)` },
          '&:before': { borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineAlpha})` },
          '&:hover:not(.Mui-disabled):before': { borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineHoverAlpha})` },
        },
        input: { ...inputTypography, boxSizing: 'border-box', paddingBlock: 0 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          borderRadius: SHAPE_TOKENS.control,
          minHeight: CONTROL_DENSITY.field.regular,
          '&.MuiInputBase-sizeSmall': {
            minHeight: CONTROL_DENSITY.field.compact,
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.field.mobile },
          },
          '&.MuiInputBase-multiline': { alignItems: 'flex-start' },
          ...mobileDensity,
          '&:hover:not(.Mui-focused):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
            borderColor: `rgba(${theme.palette.customColors.main}, ${outlineHoverAlpha})`,
          },
          '&:hover.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.error.main },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: `rgba(${theme.palette.customColors.main}, ${outlineAlpha})` },
          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.text.disabled },
        },
        input: {
          ...inputTypography,
          boxSizing: 'border-box',
          paddingBlock: 0,
        },
      },
    },
  };
};

export default input;
