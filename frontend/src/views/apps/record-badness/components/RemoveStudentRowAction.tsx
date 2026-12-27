'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

interface RemoveStudentRowActionProps {
  id: string;
  onRemove: () => void;
}

// ปุ่มของแถวสูง 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย — ขนาดจัดด้วย CSS จึงใช้ size='small' เดียว
const rowButtonSx = { height: { xs: 44, sm: 36 }, minWidth: { xs: 64, sm: 56 } } as const;

/** ปุ่มเดียวของแถวในตารางนักเรียนที่เลือกไว้ (บันทึกพฤติกรรมแบบกลุ่ม): นำรายชื่อออกจากรายการ เป็น text button สี error เพราะเป็นการลบ */
const RemoveStudentRowAction = ({ id, onRemove }: RemoveStudentRowActionProps) => (
  <Stack direction='row' spacing={1} sx={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}>
    <Button id={id} variant='text' color='error' size='small' onClick={onRemove} sx={rowButtonSx}>
      นำรายชื่อออก
    </Button>
  </Stack>
);

export default RemoveStudentRowAction;
