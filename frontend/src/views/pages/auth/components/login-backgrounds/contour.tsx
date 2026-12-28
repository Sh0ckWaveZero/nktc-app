import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { CornerPair } from './layout';
import { ACCENT_COLOR } from './layout.constants';

const CENTRE = { x: 150, y: 130 };
const SECONDS = 10;

/** วงปิดที่บิดเล็กน้อย วงนอกบิดต่างจากวงใน จึงดูเป็นเส้นชั้นความสูง ไม่ใช่วงกลมซ้อน */
const createRing = (index: number): string => {
  const radius = 34 + index * 40;
  const points = Array.from({ length: 72 }, (_, step) => {
    const angle = (step / 72) * Math.PI * 2;
    const wobble = 1 + 0.13 * Math.sin(2 * angle + 0.5 + index * 0.16) + 0.06 * Math.sin(3 * angle + 1.9 - index * 0.22);
    return `${(CENTRE.x + radius * wobble * Math.cos(angle)).toFixed(1)} ${(CENTRE.y + radius * wobble * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
};

const RINGS = Array.from({ length: 10 }, (_, index) => createRing(index));

const tide = keyframes`
  0%, 60%, 100% { opacity: 0.2; }
  22% { opacity: 0.62; }
`;

/** เส้นชั้นความสูงแบบแผนที่สำรวจ ความเข้มไล่ออกจากยอดเหมือนน้ำขึ้น */
const Contour = (): ReactElement => (
  <CornerPair size='min(52cqw, 92cqh)'>
    {RINGS.map((path, index) => (
      <Box
        key={path}
        component='path'
        d={path}
        sx={{ fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round', opacity: 0.3, animation: `${tide} ${SECONDS}s ease-in-out infinite` }}
        style={{ animationDelay: `${(index * 0.45).toFixed(2)}s` }}
      />
    ))}
    <circle cx={CENTRE.x} cy={CENTRE.y} r='8' fill={ACCENT_COLOR} />
  </CornerPair>
);

export default Contour;
