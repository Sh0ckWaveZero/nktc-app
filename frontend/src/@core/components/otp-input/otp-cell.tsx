'use client';

import type { ClipboardEvent, KeyboardEvent, PointerEvent } from 'react';

import Box from '@mui/material/Box';
import OutlinedInput from '@mui/material/OutlinedInput';
import { alpha, useTheme } from '@mui/material/styles';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

import OtpDigit from './otp-digit';
import OtpSuccessRing from './otp-success-ring';

export type OtpStatus = 'idle' | 'success' | 'error';

interface OtpCellProps {
  index: number;
  digit: string;
  length: number;
  inputLabel: string;
  status: OtpStatus;
  /** The last edit removed a digit, so the old one rolls down instead of up. */
  cleared: boolean;
  mask: boolean;
  disabled: boolean;
  autoFocus: boolean;
  reduceMotion: boolean;
  registerCell: (index: number, element: HTMLDivElement | null) => void;
  registerInput: (index: number, element: HTMLInputElement | null) => void;
  onDigitChange: (index: number, nextValue: string) => void;
  onDigitKeyDown: (index: number, event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onDigitPaste: (index: number, event: ClipboardEvent<Element>) => void;
  onDigitPointerDown: (index: number, event: PointerEvent<Element>) => void;
}

const OtpCell = ({
  index,
  digit,
  length,
  inputLabel,
  status,
  cleared,
  mask,
  disabled,
  autoFocus,
  reduceMotion,
  registerCell,
  registerInput,
  onDigitChange,
  onDigitKeyDown,
  onDigitPaste,
  onDigitPointerDown,
}: OtpCellProps) => {
  const theme = useTheme();

  return (
    <Box
      ref={(element: HTMLDivElement | null) => {
        registerCell(index, element);
      }}
      data-slot='otp-input-cell'
      data-filled={Boolean(digit)}
      sx={{ position: 'relative', flex: '0 0 auto' }}
    >
      <OutlinedInput
        value={digit}
        onChange={(event) => onDigitChange(index, event.target.value)}
        onKeyDown={(event) => onDigitKeyDown(index, event)}
        onPaste={(event) => onDigitPaste(index, event)}
        onPointerDown={(event) => onDigitPointerDown(index, event)}
        onFocus={(event) => {
          const cursorPosition = event.target.value.length;
          event.target.setSelectionRange(cursorPosition, cursorPosition);
        }}
        autoFocus={autoFocus}
        disabled={disabled}
        error={status === 'error'}
        inputRef={(element: HTMLInputElement | null) => {
          registerInput(index, element);
        }}
        slotProps={{
          input: {
            'aria-label': inputLabel + ' หลักที่ ' + (index + 1),
            autoComplete: index === 0 ? 'one-time-code' : 'off',
            inputMode: 'numeric',
            maxLength: index === 0 ? length : 1,
            pattern: '[0-9]*',
          },
        }}
        sx={{
          width: { xs: 42, sm: 48 },
          height: { xs: 48, sm: 56 },
          borderRadius: SHAPE_TOKENS.control,
          backgroundColor: alpha(theme.palette.background.paper, 0.72),
          '& .MuiOutlinedInput-input': {
            p: 0,
            textAlign: 'center',
            fontSize: { xs: '1.15rem', sm: '1.3rem' },
            fontWeight: 700,
            lineHeight: 1,
            color: 'transparent',
            caretColor: 'transparent',
            WebkitTextFillColor: 'transparent',
            userSelect: 'none',
          },
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: status === 'error' ? theme.palette.error.main : alpha(theme.palette.text.primary, 0.16),
            borderWidth: status === 'error' ? 1.5 : 1,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: status === 'error' ? theme.palette.error.main : alpha(theme.palette.primary.main, 0.55),
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: status === 'error' ? theme.palette.error.main : theme.palette.primary.main,
            borderWidth: 2,
          },
        }}
      />

      <Box
        component='span'
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <OtpDigit digit={digit} cleared={cleared} mask={mask} reduceMotion={reduceMotion} />
      </Box>

      <OtpSuccessRing visible={status === 'success'} index={index} reduceMotion={reduceMotion} />
    </Box>
  );
};

export default OtpCell;
