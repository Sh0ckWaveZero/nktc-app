'use client';

import Divider from '@mui/material/Divider';

import Can from '@/layouts/components/acl/Can';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import {
  EyeOutline,
  Fingerprint,
  FormTextboxPassword,
  TwoFactorAuthentication,
} from '@/@core/components/icon/lucide';

export interface UserDirectoryRow {
  id: string;
  username: string;
  role: string;
  account: { firstName: string | null; lastName: string | null } | null;
  authUser?: {
    twoFactorEnabled?: boolean | null;
    _count?: { passkeys: number };
  } | null;
}

interface UserRowActionsProps {
  row: UserDirectoryRow;
  displayName: string;
  onResetPassword: (user: UserDirectoryRow) => void;
  onResetMfa: (user: UserDirectoryRow) => void;
  onResetPasskey: (user: UserDirectoryRow) => void;
}

/** เมนู ••• ของแถวผู้ใช้งาน ใช้รูปแบบเดียวกับหน้านักเรียนและครู */
const UserRowActions = ({
  row,
  displayName,
  onResetPassword,
  onResetMfa,
  onResetPasskey,
}: UserRowActionsProps) => {
  const mfaEnabled = row.authUser?.twoFactorEnabled === true;
  const hasPasskey = (row.authUser?._count?.passkeys ?? 0) > 0;

  return (
    <RowActionsMenu
      rowId={row.id}
      label={displayName}
      buttonId={`user-row-options-${row.id}`}
      menuId={`user-row-menu-${row.id}`}
    >
      <RowActionMenuItem
        id={`user-view-${row.id}`}
        icon={<EyeOutline fontSize='small' sx={{ mr: 2 }} />}
        label='ดูข้อมูล'
        href={`/apps/user/view/${encodeURIComponent(row.id)}?from=users`}
      />
      <Can permission='accounts.update'>
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
        <RowActionMenuItem
          id={`user-reset-password-${row.id}`}
          icon={<FormTextboxPassword fontSize='small' sx={{ mr: 2 }} />}
          label='รีเซ็ตรหัสผ่าน'
          onSelect={() => onResetPassword(row)}
        />
        <RowActionMenuItem
          id={`user-reset-mfa-${row.id}`}
          tooltipId={`user-reset-mfa-tooltip-${row.id}`}
          enabled={mfaEnabled}
          enabledTitle='รีเซ็ตการยืนยันตัวตนสองขั้นตอน'
          disabledReason='ผู้ใช้รายนี้ยังไม่ได้เปิดใช้งาน MFA'
          icon={<TwoFactorAuthentication fontSize='small' sx={{ mr: 2 }} />}
          label='รีเซ็ต MFA'
          onSelect={() => onResetMfa(row)}
        />
        <RowActionMenuItem
          id={`user-reset-passkey-${row.id}`}
          tooltipId={`user-reset-passkey-tooltip-${row.id}`}
          enabled={hasPasskey}
          enabledTitle='รีเซ็ต Passkey ทั้งหมด'
          disabledReason='ผู้ใช้รายนี้ยังไม่มี Passkey'
          icon={<Fingerprint fontSize='small' sx={{ mr: 2 }} />}
          label='รีเซ็ต Passkey'
          onSelect={() => onResetPasskey(row)}
        />
      </Can>
    </RowActionsMenu>
  );
};

export default UserRowActions;
