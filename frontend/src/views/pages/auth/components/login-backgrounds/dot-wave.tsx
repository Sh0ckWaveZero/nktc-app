import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { ACCENT_COLOR } from './layout.constants';

const PITCH = 26;
const COLUMNS = Array.from({ length: 63 }, (_, index) => index);
/** แถวบนจางกว่าแถวล่าง คลื่นจึงค่อย ๆ หายไปก่อนถึงฟอร์ม */
const BANDS = [
  { first: 0, rows: 2, width: 4, opacity: 0.16 },
  { first: 2, rows: 3, width: 6, opacity: 0.26 },
  { first: 5, rows: 6, width: 8, opacity: 0.36 },
];
const TOP = 760;
const SECONDS = 9;
const WAVELENGTH_COLUMNS = 31;
const ACCENT_COLUMN = 47;

const swell = keyframes`
  from { transform: translateY(34px); }
  to { transform: translateY(-34px); }
`;

/** คลื่นจุดด้านล่างจอ แต่ละคอลัมน์ขยับเหลื่อมกันเป็นลูกคลื่น */
const DotWave = (): ReactElement => (
  <Box component='svg' viewBox='0 0 1600 1000' preserveAspectRatio='xMidYMax slice' sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', fill: 'none', strokeLinecap: 'round' }}>
    {COLUMNS.map((column) => {
      const x = column * PITCH - 6;
      // ครึ่งรอบคือหนึ่งช่วง from→to จึงเหลื่อมเฟสด้วย delay ติดลบของรอบเต็ม
      const delay = -((column % WAVELENGTH_COLUMNS) / WAVELENGTH_COLUMNS) * SECONDS * 2;
      return (
        <Box key={column} component='g' sx={{ animation: `${swell} ${SECONDS}s ease-in-out infinite alternate` }} style={{ animationDelay: `${delay.toFixed(2)}s` }}>
          {BANDS.map(({ first, rows, width, opacity }) => (
            <path
              key={first}
              d={Array.from({ length: rows }, (_, row) => `M${x} ${TOP + (first + row) * PITCH}h0`).join('')}
              stroke='currentColor'
              strokeWidth={width}
              opacity={opacity}
            />
          ))}
          {column === ACCENT_COLUMN && <path d={`M${x} ${TOP}h0`} stroke={ACCENT_COLOR} strokeWidth='11' />}
        </Box>
      );
    })}
  </Box>
);

export default DotWave;
