'use client';

import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { AccountEditOutline } from '@/@core/components/icon/lucide';
import type { DailyReportRow } from '../daily-report.types';

interface DailyCheckInEditRowActionProps {
  id: string;
  /** มีค่าเมื่อแก้ไขไม่ได้ และบอกว่าเพราะอะไร */
  disabledReason?: string;
  row: DailyReportRow;
  onEdit: (row: DailyReportRow) => void;
}

/** เมนู ••• ของแถวในรายงานเช็คชื่อรายวัน */
const DailyCheckInEditRowAction = ({ id, disabledReason, row, onEdit }: DailyCheckInEditRowActionProps) => {
  const { title, firstName, lastName } = row.account;

  return (
    <RowActionsMenu rowId={id} label={`${title ?? ''}${firstName} ${lastName}`}>
      <RowActionMenuItem
        id={id}
        enabled={!disabledReason}
        disabledReason={disabledReason}
        icon={<AccountEditOutline fontSize='small' sx={{ mr: 2 }} />}
        label='แก้ไขเช็คชื่อ'
        onSelect={() => onEdit(row)}
      />
    </RowActionsMenu>
  );
};

export default DailyCheckInEditRowAction;
