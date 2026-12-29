'use client';

import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { ClipboardCheckOutline, History } from '@/@core/components/icon/lucide';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { getSdqRecords } from '@/views/apps/visit/sdq/sdq-records';

interface SdqRowActionsProps {
  row: TeacherVisitStudentRow;
  onAssess: (student: TeacherVisitStudentRow) => void;
  onShowHistory: (student: TeacherVisitStudentRow) => void;
}

/** เมนู ••• ของแถวในตารางเลือกนักเรียน SDQ ประวัติมีเฉพาะคนที่เคยประเมิน */
const SdqRowActions = ({ row, onAssess, onShowHistory }: SdqRowActionsProps) => {
  const hasRecord = getSdqRecords(row).length > 0;

  return (
    <RowActionsMenu rowId={row.id} label={row.fullName} buttonId={`sdq-row-options-${row.id}`}>
      <RowActionMenuItem
        id={`sdq-assess-row-button-${row.id}`}
        icon={<ClipboardCheckOutline fontSize='small' sx={{ mr: 2 }} />}
        label={hasRecord ? 'ประเมินใหม่' : 'เริ่มประเมิน'}
        onSelect={() => onAssess(row)}
      />
      {hasRecord && (
        <RowActionMenuItem
          id={`sdq-history-row-button-${row.id}`}
          icon={<History fontSize='small' sx={{ mr: 2 }} />}
          label='ประวัติ'
          onSelect={() => onShowHistory(row)}
        />
      )}
    </RowActionsMenu>
  );
};

export default SdqRowActions;
