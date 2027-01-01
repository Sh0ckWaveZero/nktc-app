import type { ReactNode } from 'react';
import { Box, FormLabel } from '@mui/material';

interface SettingsFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: boolean;
  children: ReactNode;
}

/** วาง label นอกกรอบของ control เพื่อรักษาแนวเดียวกันทุกสถานะ */
const SettingsField = ({ id, label, required, error, children }: SettingsFieldProps) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0,
      flex: '1 1 auto',
      gap: 1.5,
      '& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root': {
        minHeight: 36,
        fontSize: 14,
        '&:not(.Mui-focused, .Mui-error, .Mui-disabled)': {
          '& .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: 'var(--settings-outline)',
            borderWidth: 1,
          },
          '&:hover .MuiOutlinedInput-notchedOutline, &:hover .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: 'var(--settings-hover)',
          },
        },
      },

      '& .MuiFormHelperText-root': { mx: 0 },
    }}
  >
    <FormLabel
      id={id + '-label'}
      htmlFor={id}
      required={required}
      error={error}
      sx={{
        display: 'block',
        fontSize: 14,
        lineHeight: '20px',
        fontWeight: 500,
        color: 'text.primary',
        '& .MuiFormLabel-asterisk': { color: 'error.main' },
      }}
    >
      {label}
    </FormLabel>
    {children}
  </Box>
);
export default SettingsField;
