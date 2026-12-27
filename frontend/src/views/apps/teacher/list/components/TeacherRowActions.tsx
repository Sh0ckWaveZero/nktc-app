'use client';

import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Link from 'next/link';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import {
  DeleteOutline,
  Fingerprint,
  FormTextboxPassword,
  TwoFactorAuthentication,
} from '@/@core/components/icon/lucide';
import type { Teacher } from '../utils/teacherUtils';
import { getFullName } from '../utils/teacherUtils';

interface TeacherRowActionsProps {
  row: Teacher;
  handleDelete: (data: Teacher) => void;
  handleEdit: (data: Teacher) => void;
  handleChangePassword: (data: Teacher) => void;
  handleResetMfa?: (data: Teacher) => void;
  handleResetPasskey?: (data: Teacher) => void;
  isAdmin?: boolean;
  onMenuOpen?: () => void;
}

// ปุ่มของแถวสูง 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย — ขนาดจัดด้วย CSS จึงใช้ size='small' เดียว
const rowButtonSx = { height: { xs: 44, sm: 36 }, minWidth: { xs: 64, sm: 56 } } as const;
const rowMenuButtonSx = { height: { xs: 44, sm: 36 }, width: { xs: 44, sm: 36 } } as const;

const getRowMenuId = (rowId: string) => `teacher-row-menu-${rowId}`;

/**
 * ปุ่มแถวของหน้าครูแบบเดียวกับหน้านักเรียน: [ดู] outlined → [แก้ไข] text → ⋮
 * ของที่เหลืออยู่ในเมนู ⋮ โดยของทำลายข้อมูลอยู่ท้ายสุดหลังเส้นคั่น
 */
const TeacherRowActions = ({
  row,
  handleDelete,
  handleEdit,
  handleChangePassword,
  handleResetMfa,
  handleResetPasskey,
  isAdmin,
  onMenuOpen,
}: TeacherRowActionsProps) => {
  const mfaEnabled = row.user?.authUser?.twoFactorEnabled === true;
  const passkeyCount = row.user?.authUser?._count?.passkeys ?? 0;
  const hasPasskey = passkeyCount > 0;

  return (
    <Stack
      id={`teacher-actions-${row.id}`}
      direction='row'
      spacing={1}
      sx={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}
    >
      <Button
        id={`teacher-view-${row.id}`}
        component={Link}
        href={`/apps/user/view/${row.id}`}
        variant='outlined'
        color='primary'
        size='small'
        onClick={(event) => event.stopPropagation()}
        sx={rowButtonSx}
      >
        ดู
      </Button>
      <Button
        id={`teacher-edit-${row.id}`}
        variant='text'
        color='primary'
        size='small'
        onClick={(event) => {
          event.stopPropagation();
          handleEdit(row);
        }}
        sx={rowButtonSx}
      >
        แก้ไข
      </Button>
      <RowActionsMenu
        rowId={row.id}
        label={getFullName(row)}
        buttonId={`teacher-row-options-${row.id}`}
        menuId={getRowMenuId(row.id)}
        stopPropagation
        buttonSx={rowMenuButtonSx}
        onOpen={onMenuOpen}
      >
        {/* MenuItem ธรรมดาต้องปิดเมนูเองผ่าน close ที่ส่งเข้ามา ส่วน RowActionMenuItem ปิดเองจากข้างใน */}
        {(closeMenu) => (
          <>
            <MenuItem
              id={`teacher-change-password-${row.id}`}
              onClick={() => {
                handleChangePassword(row);
                closeMenu();
              }}
            >
              <FormTextboxPassword fontSize='small' sx={{ mr: 2 }} />
              เปลี่ยนรหัสผ่าน
            </MenuItem>

            {isAdmin && handleResetMfa && (
              <RowActionMenuItem
                id={`teacher-reset-mfa-${row.id}`}
                tooltipId={`teacher-reset-mfa-tooltip-${row.id}`}
                enabled={mfaEnabled}
                enabledTitle='รีเซ็ตการยืนยันตัวตนสองขั้นตอน'
                disabledReason='ผู้ใช้รายนี้ยังไม่ได้เปิดใช้งาน MFA'
                icon={<TwoFactorAuthentication fontSize='small' sx={{ mr: 2 }} />}
                label='รีเซ็ต MFA'
                onSelect={() => handleResetMfa(row)}
              />
            )}

            {isAdmin && handleResetPasskey && (
              <RowActionMenuItem
                id={`teacher-reset-passkey-${row.id}`}
                tooltipId={`teacher-reset-passkey-tooltip-${row.id}`}
                enabled={hasPasskey}
                enabledTitle='รีเซ็ต Passkey ทั้งหมด'
                disabledReason='ผู้ใช้รายนี้ยังไม่มี Passkey'
                icon={<Fingerprint fontSize='small' sx={{ mr: 2 }} />}
                label='รีเซ็ต Passkey'
                onSelect={() => handleResetPasskey(row)}
              />
            )}

            {/* เส้นแบ่งต้องเป็น li ที่ไม่มีบทบาท ไม่งั้น ul[role="menu"] จะมี hr เป็นลูก ธีมให้ margin 16px จึงลดเหลือ 4px ให้พอดีเมนู */}
            <Divider component='li' role='presentation' sx={{ my: 1 }} />
            <MenuItem
              id={`teacher-delete-${row.id}`}
              onClick={() => {
                handleDelete(row);
                closeMenu();
              }}
            >
              <DeleteOutline fontSize='small' sx={{ mr: 2, color: 'error.main' }} />
              ลบ
            </MenuItem>
          </>
        )}
      </RowActionsMenu>
    </Stack>
  );
};

export default TeacherRowActions;
