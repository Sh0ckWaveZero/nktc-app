import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { ACCENT_COLOR, logoFrameSx } from './layout.constants';

const LETTER = 'M7 33V9C7 6.8 9.8 6 11.1 7.8L28.9 32.2C30.2 34 33 33.2 33 31V19';
const HAIRLINE = 0.08;
/** เส้นขอบสามชั้นรอบเส้นกลาง แบบทางเดินมีดของเครื่อง CNC */
const PASSES = [7.5, 5.1, 2.7];
const CYCLE = '12s cubic-bezier(0.45, 0, 0.3, 1) infinite';

const travel = keyframes`
  0% { offset-distance: 0%; opacity: 0; }
  4% { offset-distance: 0%; opacity: 1; }
  50%, 96% { offset-distance: 100%; opacity: 1; }
  100% { offset-distance: 100%; opacity: 0; }
`;
const cut = keyframes`
  0%, 4% { stroke-dashoffset: 1; opacity: 1; }
  50% { stroke-dashoffset: 0; opacity: 1; }
  70%, 100% { stroke-dashoffset: 0; opacity: 0; }
`;

/** ตัว N จากเส้นบางแบบทางเดินมีด จุดส้มคือหัวเครื่องมือที่วิ่งตามเส้น */
const Toolpath = (): ReactElement => (
  <Box component='svg' viewBox='0 0 40 40' sx={{ ...logoFrameSx, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }}>
    {PASSES.map((width) => (
      <g key={width}>
        <path d={LETTER} stroke='currentColor' strokeWidth={width} opacity='.34' />
        <Box component='path' d={LETTER} strokeWidth={width - HAIRLINE * 2} sx={{ stroke: (theme) => theme.palette.background.default }} />
      </g>
    ))}
    <path d={LETTER} stroke='currentColor' strokeWidth={HAIRLINE} opacity='.34' />
    <Box component='path' d={LETTER} pathLength={1} strokeWidth='.16' sx={{ stroke: ACCENT_COLOR, strokeDasharray: '1 1', opacity: 0, animation: `${cut} ${CYCLE}` }} />
    <Box component='circle' r='.6' sx={{ fill: ACCENT_COLOR, offsetPath: `path('${LETTER}')`, offsetDistance: '100%', animation: `${travel} ${CYCLE}` }} />
  </Box>
);

export default Toolpath;
