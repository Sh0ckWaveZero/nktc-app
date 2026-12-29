'use client';

import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { DeleteOutline } from '@/@core/components/icon/lucide';

interface RemoveStudentRowActionProps {
  id: string;
  studentName: string;
  onRemove: () => void;
}

/** เมนู ••• ของแถวในตารางนักเรียนที่เลือกไว้ (บันทึกแบบกลุ่ม) */
const RemoveStudentRowAction = ({ id, studentName, onRemove }: RemoveStudentRowActionProps) => (
  <RowActionsMenu rowId={id} label={studentName}>
    <RowActionMenuItem
      id={id}
      icon={<DeleteOutline fontSize='small' sx={{ mr: 2 }} />}
      label='นำรายชื่อออก'
      onSelect={onRemove}
      destructive
    />
  </RowActionsMenu>
);

export default RemoveStudentRowAction;
