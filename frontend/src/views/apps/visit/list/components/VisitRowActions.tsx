'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';

interface VisitRowActionsProps {
  row: TeacherVisitStudentRow;
  onOpenDetail: (row: TeacherVisitStudentRow) => void;
  onOpenRecord: (row: TeacherVisitStudentRow) => void;
}

// ปุ่มของแถวสูง 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย — ขนาดจัดด้วย CSS จึงใช้ size='small' เดียว
const rowButtonSx = { height: { xs: 44, sm: 36 }, minWidth: { xs: 64, sm: 56 } } as const;

/** ปุ่มของแถวในรายการเยี่ยมบ้าน: ดู (outlined) แล้วแก้ไขบันทึกหรือบันทึกเยี่ยมบ้าน (text) ไม่มีเมนู ⋮ เพราะไม่มีตัวเลือกอื่น */
const VisitRowActions = ({ row, onOpenDetail, onOpenRecord }: VisitRowActionsProps) => {
  const recordLabel = row.visitId ? 'แก้ไขบันทึก' : 'บันทึกเยี่ยมบ้าน';

  return (
    <Stack
      id={`visit-actions-${row.id}`}
      direction='row'
      spacing={1}
      sx={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}
    >
      <Button
        id={`visit-view-button-${row.id}`}
        variant='outlined'
        color='primary'
        size='small'
        aria-label={`ดูข้อมูล ${row.fullName}`}
        onClick={() => onOpenDetail(row)}
        sx={rowButtonSx}
      >
        ดู
      </Button>
      <Button
        id={`visit-action-button-${row.id}`}
        variant='text'
        size='small'
        aria-label={`${recordLabel} ${row.fullName}`}
        onClick={() => onOpenRecord(row)}
        sx={rowButtonSx}
      >
        {recordLabel}
      </Button>
    </Stack>
  );
};

export default VisitRowActions;
