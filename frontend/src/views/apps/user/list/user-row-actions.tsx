'use client';

import Divider from '@mui/material/Divider';
import { KeyRound, Lock, LockOpen } from 'lucide-react';

import { useUserProfileHref } from '@/hooks/use-user-profile-href';
import Can from '@/layouts/components/acl/Can';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import {
  AccountCheck,
  AccountOff,
  EyeOutline,
  Fingerprint,
  FormTextboxPassword,
  PencilOutline,
  TwoFactorAuthentication,
} from '@/@core/components/icon/lucide';

export type UserAccountState =
  | 'active'
  | 'must_change_password'
  | 'locked_inactivity'
  | 'locked_admin'
  | 'suspended';

export interface UserDirectoryRow {
  id: string;
  username: string;
  email?: string | null;
  role: string;
  status?: string | null;
  mustChangePassword?: boolean;
  passwordChangedAt?: string | null;
  lastLoginAt?: string | null;
  lockedAt?: string | null;
  lockedReason?: string | null;
  unlockedAt?: string | null;
  unlockedBy?: string | null;
  accountState?: UserAccountState;
  inactiveDays?: number | null;
  account: { title?: string | null; firstName: string | null; lastName: string | null; avatar?: string | null } | null;
  authUser?: {
    twoFactorEnabled?: boolean | null;
    _count?: { passkeys: number };
  } | null;
}

interface UserRowActionsProps {
  row: UserDirectoryRow;
  displayName: string;
  onEdit?: (user: UserDirectoryRow) => void;
  onToggleStatus?: (user: UserDirectoryRow) => void;
  onResetPassword: (user: UserDirectoryRow) => void;
  onResetMfa: (user: UserDirectoryRow) => void;
  onResetPasskey: (user: UserDirectoryRow) => void;
  onUnlock?: (user: UserDirectoryRow) => void;
  onLock?: (user: UserDirectoryRow) => void;
  onRequirePasswordChange?: (user: UserDirectoryRow) => void;
}

const SecurityMenuItems = ({
  row,
  isInactive,
  isLocked,
  onResetPassword,
  onResetMfa,
  onResetPasskey,
  onRequirePasswordChange,
}: Pick<
  UserRowActionsProps,
  'row' | 'onResetPassword' | 'onResetMfa' | 'onResetPasskey' | 'onRequirePasswordChange'
> & { isInactive: boolean; isLocked: boolean }) => {
  const mfaEnabled = row.authUser?.twoFactorEnabled === true;
  const hasPasskey = (row.authUser?._count?.passkeys ?? 0) > 0;

  return (
    <>
      <RowActionMenuItem
        id={`user-reset-password-${row.id}`}
        icon={<FormTextboxPassword fontSize='small' sx={{ mr: 2 }} />}
        label='รีเซ็ตรหัสผ่าน'
        onSelect={() => onResetPassword(row)}
      />
      {onRequirePasswordChange && !isInactive && !isLocked && (
        <RowActionMenuItem
          id={`user-require-password-${row.id}`}
          enabled={!row.mustChangePassword}
          enabledTitle='บังคับเปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งถัดไป'
          disabledReason='บัญชีนี้ถูกตั้งให้เปลี่ยนรหัสผ่านอยู่แล้ว'
          icon={<KeyRound size={18} style={{ marginRight: 8 }} />}
          label='บังคับเปลี่ยนรหัสผ่าน'
          onSelect={() => onRequirePasswordChange(row)}
        />
      )}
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
    </>
  );
};

const StatusMenuItems = ({
  row,
  isInactive,
  isLocked,
  onUnlock,
  onLock,
  onToggleStatus,
}: Pick<UserRowActionsProps, 'row' | 'onUnlock' | 'onLock' | 'onToggleStatus'> & {
  isInactive: boolean;
  isLocked: boolean;
}) => {
  if (!onUnlock && !onLock && !onToggleStatus) return null;

  return (
    <>
      <Divider component='li' role='presentation' sx={{ my: 1 }} />
      {isLocked && onUnlock && (
        <RowActionMenuItem
          id={`user-unlock-${row.id}`}
          icon={<LockOpen size={18} style={{ marginRight: 8 }} />}
          label='ปลดล็อกบัญชี'
          onSelect={() => onUnlock(row)}
        />
      )}
      {!isLocked && !isInactive && onLock && (
        <RowActionMenuItem
          id={`user-lock-${row.id}`}
          icon={<Lock size={18} style={{ marginRight: 8 }} />}
          label='ล็อกบัญชี'
          onSelect={() => onLock(row)}
          destructive
        />
      )}
      {onToggleStatus && (
        <RowActionMenuItem
          id={`user-toggle-status-${row.id}`}
          icon={
            isInactive ? (
              <AccountCheck fontSize='small' sx={{ mr: 2 }} />
            ) : (
              <AccountOff fontSize='small' sx={{ mr: 2 }} />
            )
          }
          label={isInactive ? 'เปิดใช้งานบัญชี' : 'ระงับบัญชี'}
          onSelect={() => onToggleStatus(row)}
          destructive={!isInactive}
        />
      )}
    </>
  );
};

/** เมนู ••• ของแถวผู้ใช้งาน ใช้รูปแบบเดียวกับหน้านักเรียนและครู */
const UserRowActions = ({
  row,
  displayName,
  onEdit,
  onToggleStatus,
  onResetPassword,
  onResetMfa,
  onResetPasskey,
  onUnlock,
  onLock,
  onRequirePasswordChange,
}: UserRowActionsProps) => {
  const profileHref = useUserProfileHref(row.id, 'users');
  const isInactive = row.status?.toLowerCase() === 'inactive';
  const isLocked = Boolean(row.lockedAt);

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
        href={profileHref}
      />
      {onEdit && (
        <RowActionMenuItem
          permission='accounts.update'
          id={`user-edit-${row.id}`}
          icon={<PencilOutline fontSize='small' sx={{ mr: 2 }} />}
          label='แก้ไข'
          onSelect={() => onEdit(row)}
        />
      )}
      <Can permission='accounts.update'>
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
        <SecurityMenuItems
          row={row}
          isInactive={isInactive}
          isLocked={isLocked}
          onResetPassword={onResetPassword}
          onResetMfa={onResetMfa}
          onResetPasskey={onResetPasskey}
          onRequirePasswordChange={onRequirePasswordChange}
        />
        <StatusMenuItems
          row={row}
          isInactive={isInactive}
          isLocked={isLocked}
          onUnlock={onUnlock}
          onLock={onLock}
          onToggleStatus={onToggleStatus}
        />
      </Can>
    </RowActionsMenu>
  );
};

export default UserRowActions;
