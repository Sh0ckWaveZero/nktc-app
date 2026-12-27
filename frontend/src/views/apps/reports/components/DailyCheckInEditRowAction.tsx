'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { AccountEditOutline } from '@/@core/components/icon/lucide';
import type { DailyReportRow } from '../daily-report.types';

interface DailyCheckInEditRowActionProps {
  id: string;
  disabled: boolean;
  row: DailyReportRow;
  onEdit: (row: DailyReportRow) => void;
}

// ปุ่มของแถวสูง 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย — ขนาดจัดด้วย CSS จึงใช้ size='small' เดียว
const rowButtonSx = { height: { xs: 44, sm: 36 }, minWidth: { xs: 64, sm: 56 } } as const;

/** ปุ่มแก้ไขเช็คชื่อของแถวในรายงานรายวัน เป็นปุ่มเดียวของแถวจึงไม่มีเมนู ⋮ */
const DailyCheckInEditRowAction = ({ id, disabled, row, onEdit }: DailyCheckInEditRowActionProps) => (
  <Stack direction='row' spacing={1} sx={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}>
    <Button
      id={id}
      variant='text'
      color='primary'
      size='small'
      startIcon={<AccountEditOutline />}
      disabled={disabled}
      onClick={() => onEdit(row)}
      sx={rowButtonSx}
    >
      แก้ไข
    </Button>
  </Stack>
);

export default DailyCheckInEditRowAction;
