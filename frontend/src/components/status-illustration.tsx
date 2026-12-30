import { useId, type ReactNode } from 'react';

import styles from './status-page.module.css';

export type StatusCode = '401' | '404' | '500';

const DIGIT_PATHS = {
  one: 'M34 46L62 22V150',
  four: 'M66 20L20 98H98M74 62V150',
  five: 'M90 22H40L34 80C46 70 60 68 70 72C106 86 100 150 56 150C42 150 32 144 24 134',
} as const;
const RIBBON_LAYERS = [
  { width: 60, opacity: 0.09 },
  { width: 42, opacity: 0.14 },
  { width: 24, opacity: 1 },
] as const;
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';

const ACCENT_COLOR = DESIGN_COLORS.brandAccent;
const TOOTH_ANGLES = [0, 60, 120, 180, 240, 300] as const;
// จุดปลายเส้นอยู่ที่ 0,0 และต้องตรงกับ offset-path ใน status-page.module.css
const FLIGHT_PATH = 'M-100 60C-108 22 -84 -6 -58 6S-52 48 -76 36S-64 -12 0 0';

interface Digit {
  shape: keyof typeof DIGIT_PATHS;
  x: number;
}

const Digits = ({ digits }: { digits: readonly Digit[] }) => (
  <g fill='none' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round'>
    {RIBBON_LAYERS.map(({ width, opacity }) => (
      <g key={width} strokeWidth={width} opacity={opacity}>
        {digits.map(({ shape, x }) => (
          <path key={x} d={DIGIT_PATHS[shape]} transform={`translate(${x} 84)`} />
        ))}
      </g>
    ))}
  </g>
);

const Gear = ({ transform, className }: { transform: string; className: string }) => (
  <g transform={transform}>
    <g className={className} fill={ACCENT_COLOR}>
      <circle r='4.8' fill='none' stroke={ACCENT_COLOR} strokeWidth='3.4' />
      {TOOTH_ANGLES.map((angle) => (
        <rect key={angle} x='-1.8' y='-8.2' width='3.6' height='3.2' rx='1.6' transform={`rotate(${angle})`} />
      ))}
    </g>
  </g>
);

const PaperPlane = () => {
  const maskId = useId();

  return (
    <g transform='translate(334 24)' fill='none' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round'>
      <mask id={maskId} maskUnits='userSpaceOnUse' x='-130' y='-30' width='150' height='110'>
        <path className={styles.trail} d={FLIGHT_PATH} pathLength={1} stroke='var(--mui-palette-common-white, #FFFFFF)' strokeWidth='8' />
      </mask>
      <path d={FLIGHT_PATH} strokeWidth='2' strokeDasharray='5 9' opacity='.55' mask={`url(#${maskId})`} />
      <path className={styles.plane} d='M12 2L70 -14L38 36L30 12ZM70 -14L30 12' strokeWidth='3' />
    </g>
  );
};

const Padlock = () => (
  <g transform='translate(234 169)'>
    <g className={styles.padlock}>
      <path d='M-24 -8V-32A24 24 0 0 1 24 -32V-8' fill='none' stroke={ACCENT_COLOR} strokeWidth='16' />
      <rect x='-44' y='-16' width='88' height='76' rx='16' fill={ACCENT_COLOR} />
      <path
        d='M0 16V32'
        fill='none'
        stroke='var(--mui-palette-background-default, #fff)'
        strokeWidth='15'
        strokeLinecap='round'
      />
    </g>
  </g>
);

const ILLUSTRATIONS: Record<StatusCode, { viewBox: string; art: ReactNode }> = {
  '401': {
    viewBox: '-27 60 470 210',
    art: (
      <>
        <Digits digits={[{ shape: 'four', x: 44 }, { shape: 'one', x: 290 }]} />
        <Padlock />
      </>
    ),
  },
  '404': {
    viewBox: '0 0 470 270',
    art: (
      <>
        <Digits digits={[{ shape: 'four', x: 44 }, { shape: 'four', x: 306 }]} />
        <PaperPlane />
        <Gear transform='translate(234.5 169) scale(7.6)' className={styles.gearTurn} />
      </>
    ),
  },
  '500': {
    viewBox: '-20 60 470 210',
    art: (
      <>
        <Digits digits={[{ shape: 'five', x: 40 }]} />
        <Gear transform='translate(230 163) scale(6.6)' className={styles.gearJam} />
        <Gear transform='translate(344 180) rotate(14) scale(6.6)' className={styles.gearJamReverse} />
      </>
    ),
  },
};

/** ตัวเลขสถานะจากเส้นและเฟืองของโลโก้ ใช้ตัวแปรธีมแบบมีค่าสำรอง จึงแสดงได้แม้ไม่มี ThemeProvider */
const StatusIllustration = ({ code }: { code: StatusCode }) => (
  <svg viewBox={ILLUSTRATIONS[code].viewBox} className={styles.illustration} aria-hidden='true' focusable='false'>
    {ILLUSTRATIONS[code].art}
  </svg>
);

export default StatusIllustration;
