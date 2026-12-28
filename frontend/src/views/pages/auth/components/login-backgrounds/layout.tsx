import type { ReactElement, ReactNode } from 'react';

import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';

/** สีส้มของเฟืองในโลโก้ ใช้เป็นจุดเน้นจุดเดียวของทุกพื้นหลัง */
export const ACCENT_COLOR = '#FF9800';

/** จอมือถือแนวตั้ง ฟอร์มไม่มีการ์ดรอง วัดจากกรอบของพื้นหลัง ตัวอย่างในหน้าตั้งค่าจึงได้ผลเดียวกัน */
export const PHONE_FRAME = '@container (max-width: 599.95px) and (max-aspect-ratio: 1/1)';

/** วางโลโก้ใหญ่กลางจอ ส่วนมือถือวางใต้ฟอร์มไม่ให้ทับตัวหนังสือ */
export const logoFrameSx: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  overflow: 'visible',
  [PHONE_FRAME]: { top: 'calc(50cqh + 185px)', left: '-3cqw', width: '104cqw', height: '104cqw' },
};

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
        sx={{ position: 'absolute', width: size, height: size, ...sx, [PHONE_FRAME]: { width: 'min(56cqw, 26cqh)', height: 'min(56cqw, 26cqh)' } }}
      >
        {children}
      </Box>
    ))}
  </>
);
