import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { CornerPair } from './layout';
import { ACCENT_COLOR } from './layout.constants';

/** ลายทองแดงเดินแนวตรงกับ 45 องศา จบที่รูเจาะ ไม่มีเส้นไหนตัดกัน */
const TRACES = [
  { d: 'M0 80H180L260 160H430', end: [430, 160] },
  { d: 'M0 120H160L260 220H360', end: null },
  { d: 'M0 160H140L280 300V390', end: [280, 390] },
  { d: 'M0 200H120L220 300V480', end: [220, 480] },
  { d: 'M0 400H60L140 480V560', end: [140, 560] },
  { d: 'M260 0V40L320 100H530', end: [530, 100] },
  { d: 'M300 0V30L330 60H450', end: [450, 60] },
  { d: 'M440 240H500L540 200', end: [540, 200] },
] as const;
const SIGNALS = [1, 3, 5];
const CHIP_PINS = 'M380 200v-12M400 200v-12M420 200v-12M380 280v12M400 280v12M420 280v12M440 260h12M360 260h-12';

const pulse = keyframes`
  0% { stroke-dashoffset: 0.14; }
  34%, 100% { stroke-dashoffset: -1.02; }
`;

/** แผงวงจรที่มุมจอ มีสัญญาณวิ่งเข้าชิปเป็นระยะ */
const Circuit = (): ReactElement => (
  <CornerPair size='min(42cqw, 78cqh)'>
    <g fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinejoin='round' opacity='.32'>
      {TRACES.map(({ d }) => (
        <path key={d} d={d} />
      ))}
      <rect x='360' y='200' width='80' height='80' rx='10' />
      <path d={CHIP_PINS} strokeLinecap='round' />
    </g>
    <circle cx='400' cy='240' r='9' fill={ACCENT_COLOR} />
    {TRACES.map(({ d, end }) =>
      end ? (
        <Box key={d} component='circle' cx={end[0]} cy={end[1]} r='7' strokeWidth='3' sx={{ fill: (theme) => theme.palette.background.default, stroke: 'color-mix(in srgb, currentColor 60%, transparent)' }} />
      ) : null,
    )}
    {SIGNALS.map((trace, index) => (
      <Box
        key={trace}
        component='path'
        d={TRACES[trace].d}
        pathLength={1}
        sx={{ fill: 'none', stroke: ACCENT_COLOR, strokeWidth: 3.5, strokeDasharray: '0.12 2', strokeDashoffset: 0.14, animation: `${pulse} 7s linear infinite` }}
        style={{ animationDelay: `${index * 1.7}s` }}
      />
    ))}
  </CornerPair>
);

export default Circuit;
