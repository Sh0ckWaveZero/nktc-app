import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { alpha, styled } from '@mui/material/styles';
import { CONTROL_DENSITY } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

// The filter fields and the text field need JSX for their wrappers, so they live in .tsx files and are re-exported here.
export { AppFilterAutocomplete, AppFilterFormControl, AppFilterSelect, AppFilterTextField } from './filter-fields';
export { default as AppTextField } from './text-field';

// ─── Style helpers ─────────────────────────────────────────────────────────────

// The border is the only thing marking a field's bounds, so it has to stay at 3:1 against the surface (WCAG 1.4.11).
// A primary tint light enough to read as idle only gets there on a dark surface, so in light mode the idle border
// is left to the theme's regular input border and the tint only shows on hover.
const SEARCH_TINT_ALPHA = { idle: 0.65, hover: 0.8 };

// ─── AppSearchTextField ────────────────────────────────────────────────────────
// Toolbar search bar with a primary-tinted border and focus glow.

export const AppSearchTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    minHeight: CONTROL_DENSITY.field.compact,
    [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.field.mobile },
    borderRadius: SHAPE_TOKENS.control,
    backgroundColor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.9 : 0.96),
    transition: 'border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease',
    '& .MuiInputAdornment-root': { color: theme.palette.primary.main },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor:
        theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, SEARCH_TINT_ALPHA.idle) : undefined,
    },
    '&:hover:not(.Mui-focused):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
      borderColor: alpha(theme.palette.primary.main, SEARCH_TINT_ALPHA.hover),
    },
    '&.Mui-focused': {
      backgroundColor: theme.palette.background.paper,
      boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.primary.main },
  },
}));

// ─── AppContainedButton ────────────────────────────────────────────────────────
// Primary action button (add/submit) with elevation shadow.

export const AppContainedButton = styled(Button)(({ theme }) => ({
  borderRadius: SHAPE_TOKENS.control,
  whiteSpace: 'nowrap',
  padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
  minHeight: 40,
  boxShadow: `0 8px 18px ${alpha(theme.palette.primary.main, 0.24)}`,
  '&:hover': {
    boxShadow: `0 10px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
  },
}));
