'use client';

import { useMay } from '@/hooks/useMay';
import Can from '@/layouts/components/acl/Can';
import Divider from '@mui/material/Divider';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import { DeleteOutline, PencilOutline } from '@/@core/components/icon/lucide';
import type { SettingsEntity } from '../settings.utils';

interface SettingsRowActionsProps {
  entity: SettingsEntity;
  id: string;
  /** ชื่อของรายการ เช่น ปวช.1/1 */
  name: string;
  /** Other records still use this one, so it cannot be deleted. */
  isLinked: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const LINKED_DELETE_REASON = 'ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่';

/** เมนู ••• ของแถวในหน้าตั้งค่า (ห้องเรียน แผนก สาขา) */
const SettingsRowActions = ({ entity, id, name, isLinked, onEdit, onDelete }: SettingsRowActionsProps) => {
  const updating = `${entity.key}s.update` as const;
  const deleting = `${entity.key}s.delete` as const;
  const mayManage = useMay({ anyOf: [updating, deleting] });
  if (!mayManage) return null;

  return (
    <RowActionsMenu rowId={`${entity.key}-${id}`} label={`${entity.fullLabel} ${name}`}>
      <RowActionMenuItem
        permission={updating}
        id={`edit-${entity.key}-${id}`}
        icon={<PencilOutline fontSize='small' sx={{ mr: 2 }} />}
        label='แก้ไข'
        onSelect={onEdit}
      />
      <Can permission={[updating, deleting]}>
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
      </Can>
      <RowActionMenuItem
        permission={deleting}
        id={`delete-${entity.key}-${id}`}
        enabled={!isLinked}
        disabledReason={LINKED_DELETE_REASON}
        icon={<DeleteOutline fontSize='small' sx={{ mr: 2 }} />}
        label='ลบ'
        onSelect={onDelete}
        destructive
      />
    </RowActionsMenu>
  );
};

export default SettingsRowActions;
