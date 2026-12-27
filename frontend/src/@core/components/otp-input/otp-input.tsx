'use client';

import { domAnimation, LazyMotion, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import OtpCaret from './otp-caret';
import OtpCell, { type OtpStatus } from './otp-cell';
import OtpHelperText from './otp-helper-text';
import { useOtpInput } from './use-otp-input';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  id?: string;
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  status?: OtpStatus;
  mask?: boolean;
}

const SHAKE = [0, -5, 4, -2, 0];

const OtpInput = ({
  value,
  onChange,
  length = 6,
  id = 'otp-input',
  label = 'รหัสยืนยัน 6 หลัก',
  helperText = 'กรอกรหัสจากแอปยืนยันตัวตน',
  error = false,
  disabled = false,
  autoFocus = false,
  status,
  mask = false,
}: OtpInputProps) => {
  const otp = useOtpInput({ value, length, onChange });
  const reduceMotion = Boolean(useReducedMotion());
  const labelId = label ? id + '-label' : undefined;
  const helperTextId = helperText ? id + '-helper-text' : undefined;
  const inputLabel = label || 'รหัสยืนยัน';
  const resolvedStatus = status || (error ? 'error' : 'idle');

  return (
    <Box
      id={id}
      role='group'
      aria-labelledby={labelId}
      aria-describedby={helperTextId}
      aria-label={label ? undefined : 'รหัสยืนยัน 6 หลัก'}
      sx={{ width: '100%' }}
    >
      {label ? (
        <Typography id={labelId} variant='subtitle2' sx={{ mb: 0.5, fontWeight: 700 }}>
          {label}
        </Typography>
      ) : null}
      <LazyMotion features={domAnimation} strict>
        <m.div
          onFocus={otp.handleRowFocus}
          onBlur={otp.handleRowBlur}
          animate={{
            x: resolvedStatus === 'error' && !reduceMotion ? SHAKE : 0,
          }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          data-slot='otp-input-row'
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(6px, 1.8vw, 8px)',
          }}
        >
          {Array.from({ length }, (_, index) => (
            <OtpCell
              key={index}
              index={index}
              digit={otp.digits[index]}
              length={length}
              inputLabel={inputLabel}
              status={resolvedStatus}
              cleared={otp.cleared}
              mask={mask}
              disabled={disabled}
              autoFocus={autoFocus && index === 0}
              reduceMotion={reduceMotion}
              registerCell={otp.registerCell}
              registerInput={otp.registerInput}
              onDigitChange={otp.handleChange}
              onDigitKeyDown={otp.handleKeyDown}
              onDigitPaste={otp.handlePaste}
              onDigitPointerDown={otp.handlePointerDown}
            />
          ))}

          {otp.caretVisible ? <OtpCaret x={otp.caretX} reduceMotion={reduceMotion} /> : null}
        </m.div>
      </LazyMotion>
      {helperText ? (
        <OtpHelperText id={helperTextId} hasError={resolvedStatus === 'error'}>
          {helperText}
        </OtpHelperText>
      ) : null}
    </Box>
  );
};

export default OtpInput;
