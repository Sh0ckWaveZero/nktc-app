import type { ReactNode } from 'react';
import type { TextFieldOwnerState, TextFieldProps } from '@mui/material/TextField';

type FieldSlotProps = TextFieldProps['slotProps'];

/**
 * บังคับ `slotProps.inputLabel.shrink = true` ทุกกรณี (object หรือ function ก็ได้) เพื่อไม่ให้ MUI ซ่อน
 * placeholder หรือ prompt ที่อยู่บนขอบขณะ label ยังไม่ย่อ โดยคง props ของ inputLabel ที่ผู้เรียกส่งมา
 */
export const withShrunkInputLabel = (slotProps: FieldSlotProps): FieldSlotProps => {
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

/**
 * ใส่ `endAdornment` ที่ให้มาเข้าไปใน `slotProps.input` กรณีผู้เรียกยังไม่ได้กำหนด endAdornment เอง
 * `{...params}` ของ Autocomplete renderInput แถบ endAdornment ของตัวเองมาด้วยเสมอ จึงให้ผู้เรียกชนะ
 */
export const withEndAdornment = (slotProps: FieldSlotProps, adornment: ReactNode): FieldSlotProps => {
  const input = slotProps?.input;

  return {
    ...slotProps,
    input: (ownerState: TextFieldOwnerState) => {
      const resolved = typeof input === 'function' ? input(ownerState) : input;
      if (resolved?.endAdornment) return resolved;
      return { ...resolved, endAdornment: adornment };
    },
  };
};
