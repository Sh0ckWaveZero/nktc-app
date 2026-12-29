import TextField from '@mui/material/TextField';
import { styled } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import type { Theme } from '@mui/material/styles';
import type { TextFieldOwnerState, TextFieldProps } from '@mui/material/TextField';
import { CONTROL_DENSITY, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { withShrunkInputLabel } from './slot-props';

// ─── Style helpers ─────────────────────────────────────────────────────────────

// MUI only clips the outline legend this narrow while it is not notched; that is the width of a closed notch.
const CLOSED_NOTCH_WIDTH = '0.01px';
// Gap between the chevron and the box edge in theme spacing units (4px), the same for a Select and an Autocomplete.
const CHEVRON_EDGE_GAP = 1;
// Class on the span a Select shows instead of a value, so the prompt is tinted apart from a value.
const SELECT_PLACEHOLDER_CLASS = 'AppFilterSelect-placeholder';

const placeholderColour = (theme: Theme) => ({
  color: theme.palette.text.secondary,
  // MUI paints the prompt as the text colour at 0.42 opacity, which is under 4.5:1 on paper.
  opacity: 1,
});

const filterFieldStyles = (theme: Theme) => ({
  // The Select root is the box itself; a TextField owns it one level down.
  '&.MuiInputBase-root.MuiOutlinedInput-root, & .MuiInputBase-root.MuiOutlinedInput-root': {
    minHeight: CONTROL_DENSITY.field.mobile,
    borderRadius: SHAPE_TOKENS.surface,
    backgroundColor: 'transparent',
  },
  // The prompt sits inside the box, so the label is hidden wherever MUI renders it —
  // as a real <label> inside a TextField/Autocomplete or as a div on some paths.
  // The label stays in the DOM as the field's accessible name.
  '& .MuiFormLabel-root, & .MuiInputLabel-root': { ...visuallyHidden, clipPath: 'inset(50%)' },
  '& .MuiInputBase-input.MuiOutlinedInput-input, & .MuiSelect-select, &.MuiInputBase-root .MuiSelect-select, &.MuiInputBase-sizeSmall .MuiSelect-select':
    {
      color: theme.palette.text.primary,
      fontSize: TYPE_SCALE.bodyLarge.size,
      letterSpacing: '-0.01em',
      '&::placeholder': placeholderColour(theme),
      '&::-webkit-input-placeholder': placeholderColour(theme),
      '&::-moz-placeholder': placeholderColour(theme),
    },
  '& .MuiSelect-icon, & .MuiAutocomplete-popupIndicator': {
    color: theme.palette.text.secondary,
  },
  '& .MuiSelect-icon': { right: theme.spacing(CHEVRON_EDGE_GAP) },
  [`& .${SELECT_PLACEHOLDER_CLASS}`]: { color: theme.palette.text.secondary },
  '& .MuiInputAdornment-positionEnd .MuiSvgIcon-root': { color: theme.palette.text.secondary },
  // The label is visually hidden, so a notch would only leave a gap in the top border.
  '& .MuiOutlinedInput-notchedOutline legend': { maxWidth: CLOSED_NOTCH_WIDTH },
});

const isEmptyFilterValue = (value: unknown): boolean => value === undefined || value === null || value === '';

// A Select has no placeholder of its own, so the prompt is rendered as its value while the value is empty.
const renderSelectPlaceholder = (placeholder: string) => () => (
  <span className={SELECT_PLACEHOLDER_CLASS}>{placeholder}</span>
);

const withSelectPlaceholder = (
  slotProps: TextFieldProps['slotProps'],
  placeholder: string,
): TextFieldProps['slotProps'] => ({
  ...slotProps,
  select: (ownerState: TextFieldOwnerState) => ({
    displayEmpty: true,
    renderValue: renderSelectPlaceholder(placeholder),
    ...(typeof slotProps?.select === 'function' ? slotProps.select(ownerState) : slotProps?.select),
  }),
});

// MUI ซ่อน placeholder ขณะ label ยังไม่ย่อ (unshrunk) จึงบังคับ `shrink: true` ผ่าน `withShrunkInputLabel` จาก slot-props ทุกกรณี

// ─── AppFilterTextField ────────────────────────────────────────────────────────

const StyledFilterTextField = styled(TextField)(({ theme }) => filterFieldStyles(theme));

/**
 * ช่องกรอง (filter field) แบบพิมพ์ข้อความ หรือ dropdown เมื่อส่ง `select`
 * Label ถูกซ่อนไว้สำหรับ screen reader และ `placeholder` คือ prompt ที่แสดงในกล่อง
 * บังคับ `slotProps.inputLabel.shrink = true` ทุกกรณี (object หรือ function ก็ได้) เพื่อไม่ให้ MUI ซ่อน placeholder ขณะ label ยังไม่ย่อ
 */
const FilterTextField = ({ placeholder, select, value, slotProps, ...props }: TextFieldProps) => {
  if (select && placeholder && isEmptyFilterValue(value)) {
    return (
      <StyledFilterTextField
        {...props}
        select
        value={value}
        placeholder={placeholder}
        slotProps={withShrunkInputLabel(withSelectPlaceholder(slotProps, placeholder))}
      />
    );
  }

  return (
    <StyledFilterTextField
      {...props}
      select={select}
      value={value}
      placeholder={placeholder}
      slotProps={withShrunkInputLabel(slotProps)}
    />
  );
};

export const AppFilterTextField = FilterTextField;
