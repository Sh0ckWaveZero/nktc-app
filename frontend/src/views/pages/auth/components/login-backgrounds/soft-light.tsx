import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { ACCENT_COLOR, PHONE_FRAME } from './layout.constants';

const drift = keyframes`
  from { transform: translate3d(-6%, -4%, 0) scale(1); }
  to { transform: translate3d(8%, 7%, 0) scale(1.12); }
`;

const glow = (color: string, strength: number): string =>
  `radial-gradient(closest-side, color-mix(in srgb, ${color} ${strength}%, transparent), color-mix(in srgb, ${color} ${strength * 0.45}%, transparent) 45%, transparent)`;

const LIGHTS = [
  { id: 'top', background: glow('currentColor', 34), seconds: 22, sx: { top: '-45cqmax', left: '-25cqmax', width: '95cqmax', height: '85cqmax' } },
  { id: 'bottom', background: glow('currentColor', 26), seconds: 28, // มือถือแคบ แสงฟ้าจะทับแสงส้มจนขุ่น จึงเลื่อนไปขอบขวา
    sx: { bottom: '-45cqmax', right: '-20cqmax', width: '90cqmax', height: '80cqmax', [PHONE_FRAME]: { right: '-62cqmax' } } },
  { id: 'accent', background: glow(ACCENT_COLOR, 24), seconds: 25, sx: { bottom: '-30cqmax', left: '-14cqmax', width: '58cqmax', height: '52cqmax' } },
];

/** แสงฟุ้งสีของวิทยาลัยลอยช้า ๆ ที่ขอบจอ */
const SoftLight = (): ReactElement => (
  <>
    {LIGHTS.map(({ id, background, seconds, sx }) => (
      <Box key={id} sx={{ position: 'absolute', background, animation: `${drift} ${seconds}s ease-in-out infinite alternate`, ...sx }} />
    ))}
  </>
);

export default SoftLight;
