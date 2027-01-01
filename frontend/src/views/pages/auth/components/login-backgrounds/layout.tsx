import type { ReactElement, ReactNode } from 'react';

import Box from '@mui/material/Box';

import { PHONE_FRAME } from './layout.constants';

const CORNERS = [
  { id: 'top-left', sx: { top: 0, left: 0 } },
  { id: 'bottom-right', sx: { bottom: 0, right: 0, transform: 'rotate(180deg)' } },
];

interface CornerPairProps {
  size: string;
  children: ReactNode;
}

/** วาดลายเดียวกันสองมุมตรงข้าม (viewBox 0 0 600 600) เว้นกลางจอไว้ให้ฟอร์ม */
export const CornerPair = ({ size, children }: CornerPairProps): ReactElement => (
  <>
    {CORNERS.map(({ id, sx }) => (
      <Box
        key={id}
        component='svg'
        viewBox='0 0 600 600'
        sx={{
          position: 'absolute',
          width: size,
          height: size,
          ...sx,
          [PHONE_FRAME]: { width: 'min(56cqw, 26cqh)', height: 'min(56cqw, 26cqh)' },
        }}
      >
        {children}
      </Box>
    ))}
  </>
);
