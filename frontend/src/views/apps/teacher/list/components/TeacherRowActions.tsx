'use client';

import { useUserProfileHref } from '@/hooks/use-user-profile-href';
import Can from '@/layouts/components/acl/Can';
import Divider from '@mui/material/Divider';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import {
  DeleteOutline,
  EyeOutline,
  Fingerprint,
  FormTextboxPassword,
  PencilOutline,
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
  onMenuOpen?: () => void;
}

/** เมนู ••• ของแถวครู: เปิดดูและแก้ไขก่อน แล้วรหัสผ่านกับความปลอดภัย ลบอยู่ท้ายสุดหลังเส้นคั่น */
const TeacherRowActions = ({
  row,
  handleDelete,
  handleEdit,
  handleChangePassword,
  handleResetMfa,
  handleResetPasskey,
  onMenuOpen,
}: TeacherRowActionsProps) => {
  const profileHref = useUserProfileHref(row.id);
  const mfaEnabled = row.user?.authUser?.twoFactorEnabled === true;
  const passkeyCount = row.user?.authUser?._count?.passkeys ?? 0;
  const hasPasskey = passkeyCount > 0;

  return (
    <RowActionsMenu
      rowId={row.id}
      label={getFullName(row)}
      buttonId={`teacher-row-options-${row.id}`}
      menuId={`teacher-row-menu-${row.id}`}
      onOpen={onMenuOpen}
    >
      <RowActionMenuItem
        id={`teacher-view-${row.id}`}
        icon={<EyeOutline fontSize='small' sx={{ mr: 2 }} />}
        label='ดูข้อมูล'
        href={profileHref}
      />
      <RowActionMenuItem
        permission='teachers.update'
        id={`teacher-edit-${row.id}`}
        icon={<PencilOutline fontSize='small' sx={{ mr: 2 }} />}
        label='แก้ไข'
        onSelect={() => handleEdit(row)}
      />
      <Can permission='accounts.update'>
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
        <RowActionMenuItem
          id={`teacher-change-password-${row.id}`}
          icon={<FormTextboxPassword fontSize='small' sx={{ mr: 2 }} />}
          label='เปลี่ยนรหัสผ่าน'
          onSelect={() => handleChangePassword(row)}
        />
        {handleResetMfa && (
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

        {handleResetPasskey && (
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
      </Can>

      <Can permission='teachers.delete'>
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
        <RowActionMenuItem
          id={`teacher-delete-${row.id}`}
          icon={<DeleteOutline fontSize='small' sx={{ mr: 2 }} />}
          label='ลบ'
          onSelect={() => handleDelete(row)}
          destructive
        />
      </Can>
    </RowActionsMenu>
  );
};

export default TeacherRowActions;
