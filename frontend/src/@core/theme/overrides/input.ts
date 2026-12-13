// ** MUI Imports
import { Theme } from '@mui/material/styles';

// The border is the only thing marking a field's bounds, so it needs at least 3:1 against the surface (WCAG 1.4.11)
const OUTLINE_ALPHA = { light: 0.6, dark: 0.45 } as const;
const OUTLINE_HOVER_ALPHA_BUMP = 0.1;

const input = (theme: Theme) => {
  const outlineAlpha = OUTLINE_ALPHA[theme.palette.mode];
  const outlineHoverAlpha = outlineAlpha + OUTLINE_HOVER_ALPHA_BUMP;

  return {
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: theme.palette.text.secondary,
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        root: {
          '&:before': {
            borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineAlpha})`,
          },
          '&:hover:not(.Mui-disabled):before': {
            borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineHoverAlpha})`,
          },
          '&.Mui-disabled:before': {
            borderBottomStyle: 'solid',
          },
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          backgroundColor: `rgba(${theme.palette.customColors.main}, 0.04)`,
          '&:hover:not(.Mui-disabled)': {
            backgroundColor: `rgba(${theme.palette.customColors.main}, 0.08)`,
          },
          '&:before': {
            borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineAlpha})`,
          },
          '&:hover:not(.Mui-disabled):before': {
            borderBottom: `1px solid rgba(${theme.palette.customColors.main}, ${outlineHoverAlpha})`,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '&:hover:not(.Mui-focused):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
            borderColor: `rgba(${theme.palette.customColors.main}, ${outlineHoverAlpha})`,
          },
          '&:hover.Mui-error .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.error.main,
          },
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: `rgba(${theme.palette.customColors.main}, ${outlineAlpha})`,
          },
          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.text.disabled,
          },
        },
      },
    },
  };
};

export default input;
