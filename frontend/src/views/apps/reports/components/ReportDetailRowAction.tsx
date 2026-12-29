'use client';

import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { EyeOutline } from '@/@core/components/icon/lucide';

interface ReportDetailRowActionProps {
  id: string;
  studentName: string;
  onOpenDetail: () => void;
}

/** เมนู ••• ของแถวในรายงานความดีและความประพฤติ */
const ReportDetailRowAction = ({ id, studentName, onOpenDetail }: ReportDetailRowActionProps) => (
  <RowActionsMenu rowId={id} label={studentName}>
    <RowActionMenuItem
      id={id}
      icon={<EyeOutline fontSize='small' sx={{ mr: 2 }} />}
      label='ดูรายละเอียด'
      onSelect={onOpenDetail}
    />
  </RowActionsMenu>
);

export default ReportDetailRowAction;
