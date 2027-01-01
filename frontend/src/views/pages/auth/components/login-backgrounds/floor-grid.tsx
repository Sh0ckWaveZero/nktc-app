import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

const WIDTH = 1600;
const HEIGHT = 460;
const FAR = 10;
const SECONDS = 27;
const ROWS = Array.from({ length: FAR - 1 }, (_, index) => index);
const COLUMNS = Array.from({ length: 41 }, (_, index) => index - 20);
const COLUMN_GAP = 230;

/** ระยะลึก 1 อยู่ขอบล่างจอ ยิ่งลึกยิ่งเข้าใกล้เส้นขอบฟ้า */
const rowAt = (depth: number): string => `translateY(${(HEIGHT / depth).toFixed(1)}px)`;

/** ใกล้ผู้ชมเส้นเคลื่อนเร็วขึ้นตามหลักทัศนมิติ จึงต้องมีจุดถี่ช่วงท้าย */
const DEPTH_STOPS = [10, 8, 6.5, 5, 4, 3.4, 2.8, 2.4, 2, 1.75, 1.5, 1.25, 1];
const advance = keyframes`
  ${DEPTH_STOPS.map((depth) => `${(((FAR - depth) / (FAR - 1)) * 100).toFixed(2)}% { transform: ${rowAt(depth)}; }`).join('\n  ')}
`;

/** พื้นตารางสามมิติเคลื่อนเข้าหาผู้ชม แล้วจางหายที่เส้นขอบฟ้า */
const FloorGrid = (): ReactElement => (
  <Box
    component='svg'
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    preserveAspectRatio='xMidYMax slice'
    sx={{
      position: 'absolute',
      left: 0,
      bottom: 0,
      width: '100%',
      height: '44%',
      fill: 'none',
      stroke: 'color-mix(in srgb, currentColor 38%, transparent)',
      strokeWidth: 1.5,
      maskImage: 'linear-gradient(to top, #000 20%, transparent 92%)',
    }}
  >
    <path d={COLUMNS.map((column) => `M${WIDTH / 2} 0L${WIDTH / 2 + column * COLUMN_GAP} ${HEIGHT}`).join('')} />
    {ROWS.map((row) => (
      <Box
        key={row}
        component='path'
        d={`M0 0H${WIDTH}`}
        sx={{ animation: `${advance} ${SECONDS}s linear infinite` }}
        style={{ transform: rowAt(FAR - row), animationDelay: `${(-(row / (FAR - 1)) * SECONDS).toFixed(2)}s` }}
      />
    ))}
  </Box>
);

export default FloorGrid;
