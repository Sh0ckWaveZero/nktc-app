import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import { styled } from '@mui/material/styles';
import { Close } from '@/@core/components/icon/lucide';
import type { ChangeEvent } from 'react';
import type { TextFieldProps } from '@mui/material/TextField';
import { withEndAdornment, withShrunkInputLabel } from './slot-props';

// The required asterisk is part of the label, so it reads in the error colour with a thin space after it,
// and a disabled field shows a greyed surface instead of only muted text.
const StyledTextField = styled(TextField)(({ theme }) => ({
  '& label .MuiInputLabel-asterisk': {
    color: theme.palette.error.main,
    '&:after': { content: "'\\2009'" },
  },
  '& .MuiInputBase-root.Mui-disabled, & .MuiInputBase-root.Mui-readOnly': {
    backgroundColor: theme.palette.action.hover,
  },
}));

// TextFieldProps ของ MUI v9 เป็น union ของแต่ละ variant จึงต้องรวมด้วย intersection แทนการ extends ด้วย interface
type AppTextFieldProps = TextFieldProps & {
  /** แสดงปุ่มล้าง (×) เมื่อช่องมีค่า ปุ่มจะไม่แสดงหากผู้เรียกกำหนด endAdornment เอง เช่น จาก `{...params}` ของ Autocomplete */
  clearable?: boolean;
  /** callback เมื่อกดปุ่มล้าง หากไม่ส่งมา component จะเรียก `onChange` ด้วยค่าว่างแทน */
  onClear?: () => void;
  /** aria-label ของปุ่มล้าง (default: `ล้าง` ต่อด้วย label ของช่อง) */
  clearLabel?: string;
  /** บังคับ label ย่ออยู่บนขอบตลอด เช่น ช่อง readOnly หรือช่องที่ placeholder ต้องแสดงเสมอ */
  shrinkLabel?: boolean;
};

type ClearableFieldChangeEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

/**
 * ช่อง input กลางของระบบ ครอบ MUI TextField ด้วยค่า default ของทีม: `fullWidth`, ดาว required สี error,
 * พื้นหลังเทาของช่อง disabled การปรับแต่งเฉพาะหน้าทำผ่าน props เดิมของ TextField (`size`, `multiline`,
 * `select`, `slotProps`, `sx`, adornment) หรือ props เพิ่มของ component นี้ ใช้แทน `TextField` ของ MUI
 * ทุกจุดรวมถึงแบบ `select` (แทน FormControl + InputLabel + Select) และใน `renderInput` ของ Autocomplete
 */
const AppTextField = ({
  clearable,
  onClear,
  clearLabel,
  shrinkLabel,
  slotProps,
  fullWidth = true,
  label,
  onChange,
  ...props
}: AppTextFieldProps) => {
  const fieldValue = props.value ?? props.defaultValue;
  const hasValue = fieldValue !== undefined && fieldValue !== null && String(fieldValue) !== '';
  const mergedSlotProps = shrinkLabel ? withShrunkInputLabel(slotProps) : slotProps;

  if (!clearable || !hasValue) {
    return (
      <StyledTextField {...props} fullWidth={fullWidth} label={label} onChange={onChange} slotProps={mergedSlotProps} />
    );
  }

  const handleClear = () => {
    if (onClear) {
      onClear();
      return;
    }
    // ไม่มี onClear จึงจำลอง event ค่าว่าง ซึ่งทั้ง RHF (`field.onChange`) และ `onChange` ของ React ใช้ได้เหมือนกัน
    onChange?.({ target: { value: '' } } as ClearableFieldChangeEvent);
  };

  const clearButton = (
    <InputAdornment position='end'>
      <IconButton
        id={props.id ? `${props.id}-clear-button` : undefined}
        size='small'
        edge='end'
        onClick={handleClear}
        aria-label={clearLabel ?? (typeof label === 'string' && label ? `ล้าง${label}` : 'ล้างค่า')}
      >
        <Close fontSize='small' />
      </IconButton>
    </InputAdornment>
  );

  return (
    <StyledTextField
      {...props}
      fullWidth={fullWidth}
      label={label}
      onChange={onChange}
      slotProps={withEndAdornment(mergedSlotProps, clearButton)}
    />
  );
};

export default AppTextField;
