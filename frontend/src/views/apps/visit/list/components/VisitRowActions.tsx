'use client';

import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { EyeOutline, PencilLine } from '@/@core/components/icon/lucide';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';

interface VisitRowActionsProps {
  row: TeacherVisitStudentRow;
  onOpenDetail: (row: TeacherVisitStudentRow) => void;
  /** Left out when the user may not record visits */
  onOpenRecord?: (row: TeacherVisitStudentRow) => void;
}

/** เมนู ••• ของแถวในรายการเยี่ยมบ้าน */
const VisitRowActions = ({ row, onOpenDetail, onOpenRecord }: VisitRowActionsProps) => (
  <RowActionsMenu rowId={row.id} label={row.fullName} buttonId={`visit-row-options-${row.id}`}>
    <RowActionMenuItem
      id={`visit-view-button-${row.id}`}
      icon={<EyeOutline fontSize='small' sx={{ mr: 2 }} />}
      label='ดูข้อมูล'
      onSelect={() => onOpenDetail(row)}
    />
    {onOpenRecord && (
      <RowActionMenuItem
        id={`visit-action-button-${row.id}`}
        icon={<PencilLine fontSize='small' sx={{ mr: 2 }} />}
        label={row.visitId ? 'แก้ไขบันทึก' : 'บันทึกเยี่ยมบ้าน'}
        onSelect={() => onOpenRecord(row)}
      />
    )}
  </RowActionsMenu>
);

export default VisitRowActions;
