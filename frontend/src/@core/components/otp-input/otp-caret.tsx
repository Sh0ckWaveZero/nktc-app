'use client';

import * as m from 'motion/react-m';
import { useTheme } from '@mui/material/styles';

interface OtpCaretProps {
  x: number;
  reduceMotion: boolean;
}

const CARET_SPRING = { type: 'spring', stiffness: 500, damping: 40 } as const;
const BLINK = {
  duration: 1.1,
  times: [0, 0.5, 0.5, 1],
  repeat: Infinity,
  ease: 'linear' as const,
};

const OtpCaret = ({ x, reduceMotion }: OtpCaretProps) => {
  const theme = useTheme();

  return (
    <m.span
      aria-hidden
      data-slot='otp-input-caret'
      initial={false}
      animate={{
        x,
        y: '-50%',
        opacity: [1, 1, 0, 0],
      }}
      transition={{
        x: reduceMotion ? { duration: 0 } : CARET_SPRING,
        opacity: BLINK,
      }}
      style={{
        position: 'absolute',
        left: 0,
        top: '50%',
        width: 2,
        borderRadius: 999,
        height: 'clamp(20px, 5.5vw, 24px)',
        backgroundColor: theme.palette.text.primary,
        pointerEvents: 'none',
      }}
    />
  );
};

export default OtpCaret;
