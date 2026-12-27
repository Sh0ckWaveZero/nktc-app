'use client';

import MenuItem from '@mui/material/MenuItem';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import {
  DeleteOutline,
  Fingerprint,
  FormTextboxPassword,
  TwoFactorAuthentication,
} from '@/@core/components/icon/lucide';
import type { Teacher } from '../utils/teacherUtils';
import { getFullName } from '../utils/teacherUtils';

interface RowOptionsProps {
  row: Teacher;
  handleDelete: (data: Teacher) => void;
  handleEdit: (data: Teacher) => void;
  handleChangePassword: (data: Teacher) => void;
  handleResetMfa?: (data: Teacher) => void;
  handleResetPasskey?: (data: Teacher) => void;
  isAdmin?: boolean;
  onMenuOpen?: () => void;
}

const getRowMenuId = (rowId: string) => `teacher-row-menu-${rowId}`;

/**
 * เมนู ⋮ ของการ์ดครูบนมือถือ (TeacherMobileCard) — ปุ่ม [ดู][แก้ไข] ของเดสก์ท็อปอยู่ใน TeacherRowActions
 * id ของตัวเลือกต้องไม่ซ้ำกันจึงเมนูนี้ไม่มีดู/แก้ไข ดูผ่านชื่อที่ลิงก์อยู่แล้วในหัวการ์ด
 */
const RowOptions = ({
  row,
  handleDelete,
  handleChangePassword,
  handleResetMfa,
  handleResetPasskey,
  isAdmin,
  onMenuOpen,
}: RowOptionsProps) => {
  const mfaEnabled = row.user?.authUser?.twoFactorEnabled === true;
  const passkeyCount = row.user?.authUser?._count?.passkeys ?? 0;
  const hasPasskey = passkeyCount > 0;

  return (
    <RowActionsMenu
      rowId={row.id}
      label={getFullName(row)}
      buttonId={`teacher-row-options-${row.id}`}
      menuId={getRowMenuId(row.id)}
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
  );
};

export default RowOptions;
