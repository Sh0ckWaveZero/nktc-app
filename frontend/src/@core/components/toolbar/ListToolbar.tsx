import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';
import type { ReactNode } from 'react';

export interface ListToolbarProps {
  id: string;
  /** ช่องค้นหา ช่องกรอง และ ListToolsMenu ของหน้ารายการ */
  children?: ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * แถวช่องค้นหา ช่องกรอง และปุ่มเครื่องมือของหน้ารายการ
 * ปุ่มเพิ่มของหน้าอยู่ใน PageHeader actions เมื่อไม่มีช่องให้แสดงจะไม่วาดอะไรเลย
 * บนมือถือจัดเป็นคอลัมน์และยืดลูกทุกตัวให้เต็มความกว้าง
 */
const ListToolbar = ({ id, children, sx }: ListToolbarProps) =>
  children ? (
    <Stack
      id={`${id}-body`}
      direction={{ xs: 'column', sm: 'row' }}
      useFlexGap
      spacing={1.5}
      sx={[
        { width: '100%', flexWrap: 'wrap', alignItems: { xs: 'stretch', sm: 'center' } },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Stack>
  ) : null;

export default ListToolbar;
