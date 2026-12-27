'use client';

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useTheme } from '@mui/material/styles';

interface OtpDigitProps {
  digit: string;
  /** The last edit removed a digit, so the old one rolls down instead of up. */
  cleared: boolean;
  mask: boolean;
  reduceMotion: boolean;
}

const ROLL_SPRING = { type: 'spring', stiffness: 500, damping: 34 } as const;
const ROLL_EXIT = { duration: 0.14, ease: 'easeIn' as const };
const ROLL = {
  initial: { y: '110%' },
} as const;

const OtpDigit = ({ digit, cleared, mask, reduceMotion }: OtpDigitProps) => {
  const theme = useTheme();

  return (
    <AnimatePresence initial={false}>
      {digit ? (
        <m.span
          key={digit}
          variants={ROLL}
          initial={reduceMotion ? false : 'initial'}
          animate={{
            y: 0,
            transition: reduceMotion ? { duration: 0 } : ROLL_SPRING,
          }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0 } }
              : {
                  y: cleared ? '110%' : '-110%',
                  opacity: 0,
                  transition: ROLL_EXIT,
                }
          }
          data-slot='otp-input-char'
          style={{
            color: theme.palette.text.primary,
            fontSize: 'clamp(1.15rem, 4vw, 1.3rem)',
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          {mask ? '•' : digit}
        </m.span>
      ) : null}
    </AnimatePresence>
  );
};

export default OtpDigit;
