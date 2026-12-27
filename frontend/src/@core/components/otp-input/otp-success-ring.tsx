'use client';

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useTheme } from '@mui/material/styles';

interface OtpSuccessRingProps {
  visible: boolean;
  /** Position of the cell. Later cells draw their ring later. */
  index: number;
  reduceMotion: boolean;
}

const OtpSuccessRing = ({ visible, index, reduceMotion }: OtpSuccessRingProps) => {
  const theme = useTheme();

  return (
    <AnimatePresence>
      {visible ? (
        <m.svg
          aria-hidden
          data-slot='otp-input-ring'
          viewBox='0 0 56 56'
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <m.rect
            x={1}
            y={1}
            width={54}
            height={54}
            rx={11}
            fill='none'
            stroke={theme.palette.success.main}
            strokeWidth={2}
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    duration: 0.45,
                    ease: 'easeOut',
                    delay: 0.15 + index * 0.05,
                  }
            }
          />
        </m.svg>
      ) : null}
    </AnimatePresence>
  );
};

export default OtpSuccessRing;
