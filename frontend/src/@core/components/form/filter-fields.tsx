import Autocomplete from '@mui/material/Autocomplete';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import { alpha, styled } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import type { AutocompleteProps } from '@mui/material/Autocomplete';
import type { FormControlProps } from '@mui/material/FormControl';
import type { SelectProps } from '@mui/material/Select';
import type { Theme } from '@mui/material/styles';
import type { TextFieldOwnerState, TextFieldProps } from '@mui/material/TextField';
import type { JSX } from 'react';
import { CONTROL_DENSITY, FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

// ─── Style helpers ─────────────────────────────────────────────────────────────

// MUI only clips the outline legend this narrow while it is not notched; that is the width of a closed notch.
const CLOSED_NOTCH_WIDTH = '0.01px';
// Gap between the chevron and the box edge in theme spacing units (4px), the same for a Select and an Autocomplete.
const CHEVRON_EDGE_GAP = 1;
// Class on the span a Select shows instead of a value, so the prompt is tinted apart from a value.
const SELECT_PLACEHOLDER_CLASS = 'AppFilterSelect-placeholder';
const POPUP_BUTTON_ID_SUFFIX = '-popup-button';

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
  '& .MuiInputBase-input.MuiOutlinedInput-input, & .MuiSelect-select, &.MuiInputBase-root .MuiSelect-select, &.MuiInputBase-sizeSmall .MuiSelect-select': {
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

const filterLabelStyles = (theme: Theme) => ({
  // The prompt sits inside the box; the label stays for screen readers as the field's accessible name.
  '& .MuiInputLabel-root': visuallyHidden,
  '& .MuiFormHelperText-root:not(.Mui-error)': {
    color: theme.palette.text.secondary,
    fontWeight: FONT_WEIGHTS.medium,
  },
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

// MUI ซ่อน placeholder ขณะ label ยังไม่ย่อ (unshrunk) จึงบังคับ `shrink: true` ทุกกรณี เพื่อให้ prompt แสดงเสมอ
const withShrunkInputLabel = (slotProps: TextFieldProps['slotProps']): TextFieldProps['slotProps'] => {
  const inputLabel = slotProps?.inputLabel;
  if (!inputLabel) return { ...slotProps, inputLabel: { shrink: true } };
  if (typeof inputLabel === 'function') {
    return {
      ...slotProps,
      inputLabel: (ownerState: TextFieldOwnerState) => ({ ...inputLabel(ownerState), shrink: true }),
    };
  }
  return { ...slotProps, inputLabel: { ...inputLabel, shrink: true } };
};

const withPopupButtonId = (
  slotProps: FilterAutocompleteProps['slotProps'],
  id: string | undefined,
): FilterAutocompleteProps['slotProps'] => {
  if (!id) return slotProps;
  const withId = (props: object) => ({ id: `${id}${POPUP_BUTTON_ID_SUFFIX}`, ...props });
  const popupIndicator = slotProps?.popupIndicator;

  return {
    ...slotProps,
    popupIndicator:
      typeof popupIndicator === 'function'
        ? (ownerState) => withId(popupIndicator(ownerState))
        : withId(popupIndicator ?? {}),
  };
};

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

// ─── AppFilterSelect ───────────────────────────────────────────────────────────

const StyledFilterSelect = styled(Select)(({ theme }) => filterFieldStyles(theme)) as unknown as typeof Select;

type FilterSelectProps = SelectProps<unknown> & { placeholder?: string };

const FilterSelect = ({ placeholder, value, displayEmpty, renderValue, ...props }: FilterSelectProps) => {
  const showsPlaceholder = Boolean(placeholder) && isEmptyFilterValue(value);

  return (
    <StyledFilterSelect
      {...props}
      value={value}
      displayEmpty={showsPlaceholder || displayEmpty}
      renderValue={showsPlaceholder && placeholder ? renderSelectPlaceholder(placeholder) : renderValue}
    />
  );
};

type FilterSelectComponent = <Value = unknown>(props: SelectProps<Value> & { placeholder?: string }) => JSX.Element;

/**
 * Dropdown กรองข้อมูล ใช้คู่กับ `AppFilterFormControl` เพื่อให้ label เป็น accessible name
 * เมื่อ `value` ว่างจะแสดง `placeholder` สีเทาในกล่อง และไม่มีปุ่มล้าง (×) ให้เลือกตัวเลือก "ทุก…" เพื่อรีเซ็ต
 */
export const AppFilterSelect = FilterSelect as unknown as FilterSelectComponent;

// ─── AppFilterFormControl ──────────────────────────────────────────────────────

const StyledFilterFormControl = styled(FormControl)(({ theme }) => filterLabelStyles(theme));

/** FormControl ของ filter field: ซ่อน label แต่คง helper text เดิม */
const FilterFormControl = (props: FormControlProps) => <StyledFilterFormControl {...props} />;

export const AppFilterFormControl = FilterFormControl;

// ─── AppFilterAutocomplete ─────────────────────────────────────────────────────

const StyledFilterAutocomplete = styled(Autocomplete)(({ theme }) => ({
  ...filterFieldStyles(theme),
  // MUI pads the input root for a 56px field; the 44px box centres its text instead.
  '& .MuiInputBase-root.MuiOutlinedInput-root.MuiAutocomplete-inputRoot': { paddingBlock: 0 },
  '& .MuiInputBase-root .MuiInputBase-input.MuiAutocomplete-input': { paddingBlock: 0 },
  '&.MuiAutocomplete-root .MuiOutlinedInput-root .MuiAutocomplete-endAdornment': {
    right: theme.spacing(CHEVRON_EDGE_GAP),
  },
  '& + .MuiAutocomplete-popper .MuiAutocomplete-paper': {
    borderRadius: SHAPE_TOKENS.surface,
    border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
    boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.32 : 0.1)}`,
  },
  '& + .MuiAutocomplete-popper .MuiAutocomplete-option': {
    fontSize: TYPE_SCALE.body.size,
    letterSpacing: '-0.01em',
  },
})) as typeof Autocomplete;

type FilterAutocompleteProps = AutocompleteProps<unknown, false, boolean, false>;

/**
 * Autocomplete สำหรับกรองข้อมูล ไม่มีปุ่มล้าง (×) ตาม mockup รีเซ็ตได้ด้วยปุ่ม Escape
 * ช่องค้นหาที่พิมพ์ข้อความอิสระส่ง `disableClearable={false}` เพื่อคงปุ่มล้างของช่องข้อความ
 */
const FilterAutocomplete = ({ id, slotProps, disableClearable, ...props }: FilterAutocompleteProps) => (
  <StyledFilterAutocomplete
    {...props}
    id={id}
    disableClearable={disableClearable ?? true}
    clearOnEscape
    slotProps={withPopupButtonId(slotProps, id)}
  />
);

export const AppFilterAutocomplete = FilterAutocomplete as typeof Autocomplete;
