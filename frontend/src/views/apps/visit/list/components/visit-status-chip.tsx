import { memo } from 'react';
import Chip from '@mui/material/Chip';
import { type TeacherVisitStudentRow } from '@/hooks/queries/useVisits';

/** ชิปสถานะการบันทึกผลเยี่ยมบ้าน (visit status chip) */
const VisitStatusChip = memo(({ row }: { row: TeacherVisitStudentRow }) => {
  const isRecorded = row.visitStatus === 'recorded';

  return (
    <Chip
      id={`visit-status-chip-${row.id}`}
      size='small'
      color={isRecorded ? 'success' : 'warning'}
      label={isRecorded ? 'บันทึกแล้ว' : 'รอบันทึก'}
    />
  );
});

VisitStatusChip.displayName = 'VisitStatusChip';

export default VisitStatusChip;
