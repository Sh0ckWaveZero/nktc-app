import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { ACCENT_COLOR, PHONE_FRAME } from './layout.constants';

interface GearProps {
  x: number;
  y: number;
  radius: number;
  teeth: number;
  ring: number;
  /** องศาของฟันซี่แรก */
  phase: number;
  color: string;
  opacity: number;
  /** วินาทีต่อรอบ */
  duration: number;
  reverse?: boolean;
}

const RATIO = 6;
const SMALL_RADIUS = 42;
const LARGE_RADIUS = SMALL_RADIUS * RATIO;
const SMALL_TEETH = 6;
const TOOTH_WIDTH = ((2 * Math.PI * SMALL_RADIUS) / SMALL_TEETH) * 0.42;
/** ทิศจากกลางเฟืองใหญ่ไปเฟืองเล็ก */
const MESH_ANGLE = -128;
const MESH_DISTANCE = LARGE_RADIUS + SMALL_RADIUS * 0.8;
const LARGE = { x: 905, y: 575 };
const SMALL_SECONDS = 36;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;
const SMALL = {
  x: Math.round(LARGE.x + MESH_DISTANCE * Math.cos(toRadians(MESH_ANGLE))),
  y: Math.round(LARGE.y + MESH_DISTANCE * Math.sin(toRadians(MESH_ANGLE))),
};

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const Gear = ({ x, y, radius, teeth, ring, phase, color, opacity, duration, reverse = false }: GearProps): ReactElement => {
  const body = radius - TOOTH_WIDTH * 0.3;
  const path = Array.from({ length: teeth }, (_, index) => {
    const angle = toRadians(phase + (index * 360) / teeth);
    const at = (r: number) => `${(x + r * Math.cos(angle)).toFixed(1)} ${(y + r * Math.sin(angle)).toFixed(1)}`;
    return `M${at(body)}L${at(radius)}`;
  }).join('');
  return (
    <Box
      component='g'
      sx={{ fill: 'none', stroke: color, opacity, transformOrigin: `${x}px ${y}px`, animation: `${spin} ${duration}s linear infinite ${reverse ? 'reverse' : 'normal'}` }}
    >
      <circle cx={x} cy={y} r={body - ring / 2} strokeWidth={ring} />
      <path d={path} strokeWidth={TOOTH_WIDTH} strokeLinecap='round' />
    </Box>
  );
};

/** เฟืองใหญ่ขับเฟืองเล็กสีส้ม อัตราทด 6:1 ฟันจึงขบกันตลอดการหมุน */
const GearMesh = (): ReactElement => (
  <Box
    component='svg'
    viewBox='0 0 960 600'
    preserveAspectRatio='xMaxYMax slice'
    sx={{ position: 'absolute', right: 0, bottom: 0, width: '100%', height: '100%', [PHONE_FRAME]: { width: '150cqw', height: '94cqw' } }}
  >
    <Gear {...LARGE} radius={LARGE_RADIUS} teeth={SMALL_TEETH * RATIO} ring={LARGE_RADIUS * 0.3} phase={MESH_ANGLE} color='currentColor' opacity={0.12} duration={SMALL_SECONDS * RATIO} />
    <Gear {...SMALL} radius={SMALL_RADIUS} teeth={SMALL_TEETH} ring={SMALL_RADIUS * 0.4} phase={MESH_ANGLE + 180 + 180 / SMALL_TEETH} color={ACCENT_COLOR} opacity={1} duration={SMALL_SECONDS} reverse />
  </Box>
);

export default GearMesh;
