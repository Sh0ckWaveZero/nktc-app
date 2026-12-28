import { memo } from 'react';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';

/** ชิปสถานะการบันทึกผลเยี่ยมบ้าน (visit status chip) บันทึกแล้วแสดงข้อความ รอบันทึกแสดงชิปสีเหลือง */
const VisitStatusChip = memo(({ row }: { row: TeacherVisitStudentRow }) =>
  row.visitStatus === 'recorded' ? (
    <Typography variant='body2'>บันทึกแล้ว</Typography>
  ) : (
    <Chip id={`visit-status-chip-${row.id}`} size='small' color='warning' label='รอบันทึก' />
  ),
);

VisitStatusChip.displayName = 'VisitStatusChip';

export default VisitStatusChip;
