import { useId, type ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { createLogoDotMatrix, DOT_PITCH, GEAR_CENTRE } from '../../utils/logo-dot-matrix';
import { ACCENT_COLOR, logoFrameSx } from './layout.constants';

const MATRIX = createLogoDotMatrix();
const RING_STYLES = [
  { width: 0.22, opacity: 0.24 },
  { width: 0.34, opacity: 0.29 },
  { width: 0.46, opacity: 0.34 },
];
const CYCLE_SECONDS = 11;
const TRAVEL_SECONDS = 3.2;
const START_DELAY_SECONDS = 0.8;

/** ติดเร็ว ดับช้า จึงเห็นเป็นหางตามหลังสัญญาณ แล้วพักจนจบรอบ */
const flash = keyframes`
  0% { opacity: 0; }
  1.5% { opacity: 1; }
  9%, 100% { opacity: 0; }
`;

/** เฟืองหมุนสองฟันตอนสัญญาณไปถึง (0.8 + 3.2 วินาที จากรอบ 11 วินาที) แล้วหยุด จบรอบที่ทรงเดิมพอดี */
const turn = keyframes`
  0%, 36% { transform: rotate(0deg); opacity: 0.5; animation-timing-function: cubic-bezier(0.3, 0, 0.2, 1); }
  42% { opacity: 1; }
  52% { transform: rotate(120deg); opacity: 1; }
  64%, 100% { transform: rotate(120deg); opacity: 0.5; }
`;

/** โลโก้ N กับเฟืองเป็นจุด มีสัญญาณสีส้มวิ่งตามเส้นไปหมุนเฟืองเป็นระยะ */
const LogoDotField = (): ReactElement => {
  const id = useId();
  return (
  <Box component='svg' viewBox='0 0 40 40' sx={logoFrameSx}>
    <defs>
      <pattern id={`${id}-grid`} width={DOT_PITCH} height={DOT_PITCH} patternUnits='userSpaceOnUse'>
        <circle cx={DOT_PITCH / 2} cy={DOT_PITCH / 2} r='.06' fill='currentColor' />
      </pattern>
      <radialGradient id={`${id}-fade`} cx='20' cy='20' r='44' gradientUnits='userSpaceOnUse'>
        <stop offset='.35' stopColor='#fff' />
        <stop offset='1' stopColor='#fff' stopOpacity='0' />
      </radialGradient>
      <mask id={`${id}-mask`} maskUnits='userSpaceOnUse' x='-80' y='-80' width='200' height='200'>
        <rect x='-80' y='-80' width='200' height='200' fill={`url(#${id}-fade)`} />
      </mask>
    </defs>
    <rect x='-80' y='-80' width='200' height='200' fill={`url(#${id}-grid)`} mask={`url(#${id}-mask)`} opacity='.3' />
    {/* ลบจุดพื้นหลังใต้ตัว N ไม่ให้เห็นเป็นไส้กลางจุด */}
    <Box component='g' sx={(theme) => ({ fill: 'none', stroke: theme.palette.background.default, strokeWidth: 0.2, strokeLinecap: 'round' })}>
      {MATRIX.rings.map((path, index) => (
        <path key={RING_STYLES[index].width} d={path} />
      ))}
    </Box>
    <g fill='none' stroke='currentColor' strokeLinecap='round'>
      {MATRIX.rings.map((path, index) => (
        <path key={RING_STYLES[index].width} d={path} strokeWidth={RING_STYLES[index].width} opacity={RING_STYLES[index].opacity} />
      ))}
    </g>
    <Box component='circle' cx={GEAR_CENTRE.x} cy={GEAR_CENTRE.y} r='6.2' sx={{ fill: (theme) => theme.palette.background.default }} />
    <Box
      component='path'
      d={MATRIX.gear}
      sx={{
        fill: 'none',
        stroke: ACCENT_COLOR,
        strokeWidth: 0.5,
        strokeLinecap: 'round',
        opacity: 0.5,
        transformOrigin: `${GEAR_CENTRE.x}px ${GEAR_CENTRE.y}px`,
        animation: `${turn} ${CYCLE_SECONDS}s linear infinite`,
      }}
    />
    <Box
      component='g'
      sx={{
        fill: 'none',
        stroke: ACCENT_COLOR,
        strokeWidth: 0.5,
        strokeLinecap: 'round',
        '& path': { opacity: 0, animation: `${flash} ${CYCLE_SECONDS}s linear infinite both` },
      }}
    >
      {MATRIX.signal.map(({ path, progress }) => (
        <path key={progress} d={path} style={{ animationDelay: `${(START_DELAY_SECONDS + progress * TRAVEL_SECONDS).toFixed(2)}s` }} />
      ))}
    </Box>
  </Box>
  );
};

export default LogoDotField;
