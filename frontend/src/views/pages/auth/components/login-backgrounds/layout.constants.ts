import type { SxProps, Theme } from '@mui/material/styles';

/** สีส้มของเฟืองในโลโก้ ใช้เป็นจุดเน้นจุดเดียวของทุกพื้นหลัง */
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';

export const ACCENT_COLOR = DESIGN_COLORS.brandAccent;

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
