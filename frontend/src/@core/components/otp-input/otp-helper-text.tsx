'use client';

import type { ReactNode } from 'react';
import FormHelperText from '@mui/material/FormHelperText';

interface OtpHelperTextProps {
  id?: string;
  hasError: boolean;
  children: ReactNode;
}

const OtpHelperText = ({ id, hasError, children }: OtpHelperTextProps) => (
  <FormHelperText
    id={id}
    error={hasError}
    role={hasError ? 'alert' : undefined}
    aria-live={hasError ? 'polite' : undefined}
    sx={{
      display: 'block',
      mt: 1,
      ml: 0,
      textAlign: 'center',
      fontWeight: hasError ? 600 : undefined,
    }}
  >
    {children}
  </FormHelperText>
);

export default OtpHelperText;
