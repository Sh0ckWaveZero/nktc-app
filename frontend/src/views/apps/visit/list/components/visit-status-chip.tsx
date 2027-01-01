import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { memo } from 'react';
import { type TeacherVisitStudentRow } from '@/hooks/queries/useVisits';

/** ชิปสถานะการบันทึกผลเยี่ยมบ้าน (visit status chip) */
interface VisitStatusChipProps {
  row: TeacherVisitStudentRow;
  id?: string;
}
const VisitStatusChip = memo(({ row, id }: VisitStatusChipProps) => {
  const isRecorded = row.visitStatus === 'recorded';

  return (
    <StatusBadge
      id={id ?? `visit-status-chip-${row.id}`}
      tone={isRecorded ? 'success' : 'warning'}
      label={isRecorded ? 'บันทึกแล้ว' : 'รอบันทึก'}
    />
  );
});

VisitStatusChip.displayName = 'VisitStatusChip';

export default VisitStatusChip;
