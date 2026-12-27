'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { getSdqRecords } from '@/views/apps/visit/sdq/sdq-records';

interface SdqRowActionsProps {
  row: TeacherVisitStudentRow;
  onAssess: (student: TeacherVisitStudentRow) => void;
  onShowHistory: (student: TeacherVisitStudentRow) => void;
}

// ปุ่มของแถวสูง 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย — ขนาดจัดด้วย CSS จึงใช้ size='small' เดียว
const rowButtonSx = { height: { xs: 44, sm: 36 }, minWidth: { xs: 64, sm: 56 } } as const;

/** ปุ่มของแถวในตารางเลือกนักเรียน SDQ: ประเมิน (outlined) แล้วประวัติ (text แสดงเฉพาะเมื่อเคยประเมิน) ไม่มีเมนู ⋮ เพราะไม่มีตัวเลือกอื่น */
const SdqRowActions = ({ row, onAssess, onShowHistory }: SdqRowActionsProps) => {
  const hasRecord = getSdqRecords(row).length > 0;

  return (
    <Stack
      id={`sdq-actions-${row.id}`}
      direction='row'
      spacing={1}
      sx={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}
    >
      <Button
        id={`sdq-assess-row-button-${row.id}`}
        variant='outlined'
        color='primary'
        size='small'
        onClick={() => onAssess(row)}
        sx={rowButtonSx}
      >
        {hasRecord ? 'ประเมินใหม่' : 'เริ่มประเมิน'}
      </Button>
      {hasRecord && (
        <Button
          id={`sdq-history-row-button-${row.id}`}
          variant='text'
          size='small'
          onClick={() => onShowHistory(row)}
          sx={rowButtonSx}
        >
          ประวัติ
        </Button>
      )}
    </Stack>
  );
};

export default SdqRowActions;
