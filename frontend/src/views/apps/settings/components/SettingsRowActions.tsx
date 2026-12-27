'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { DeleteOutline, PencilOutline } from '@/@core/components/icon/lucide';
import type { SettingsEntity } from '../settings.utils';

interface SettingsRowActionsProps {
  entity: SettingsEntity;
  id: string;
  /** Other records still use this one, so it cannot be deleted. */
  isLinked: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const LINKED_DELETE_REASON = 'ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่';

// ปุ่มของแถวสูง 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย — ขนาดจัดด้วย CSS จึงใช้ size='small' เดียว
const rowButtonSx = { height: { xs: 44, sm: 36 }, minWidth: { xs: 64, sm: 56 } } as const;

// รายการที่ยังถูกใช้อยู่: ปุ่มลบต้องไม่ดูเป็นปุ่มทำลาย จึงคงสีตัวหนังสือปกติและไม่มีพื้นเมื่อชี้
const linkedDeleteSx = { color: 'text.secondary', opacity: 1, '&:hover': { backgroundColor: 'transparent', color: 'text.secondary' } };

/** ปุ่มแก้ไขและลบของแถวในหน้าตั้งค่า (ห้องเรียน แผนก สาขา) มีชื่อที่มองเห็นเสมอ ส่วนชื่อ accessible บอกเพิ่มว่าเป็นรายการอะไร */
const SettingsRowActions = ({ entity, id, isLinked, onEdit, onDelete }: SettingsRowActionsProps) => {
  const deleteButton = (
    <Button
      id={`delete-${entity.key}-${id}`}
      aria-label={`ลบ ${entity.fullLabel}`}
      aria-disabled={isLinked}
      size='small'
      variant='text'
      color={isLinked ? 'inherit' : 'error'}
      startIcon={<DeleteOutline />}
      onClick={() => {
        if (isLinked) return;
        onDelete();
      }}
      sx={[rowButtonSx, ...(isLinked ? [linkedDeleteSx] : [])]}
    >
      ลบ
    </Button>
  );

  return (
    <Stack direction='row' spacing={1} sx={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}>
      <Button
        id={`edit-${entity.key}-${id}`}
        aria-label={`แก้ไข ${entity.fullLabel}`}
        size='small'
        variant='text'
        color='primary'
        startIcon={<PencilOutline />}
        onClick={onEdit}
        sx={rowButtonSx}
      >
        แก้ไข
      </Button>
      {/* describeChild ให้ tooltip บรรยายปุ่ม (เหตุผลที่ลบไม่ได้) ไม่ใช่ตั้งชื่อให้มัน */}
      {isLinked ? (
        <Tooltip title={LINKED_DELETE_REASON} describeChild>
          {deleteButton}
        </Tooltip>
      ) : (
        deleteButton
      )}
    </Stack>
  );
};

export default SettingsRowActions;
