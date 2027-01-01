'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import {
  Ban,
  BookOpen,
  CircleCheck,
  Fingerprint,
  GraduationCap,
  KeyRound,
  Landmark,
  Lock,
  ShieldCheck,
  ShieldOff,
  UserRound,
  Users,
} from 'lucide-react';

import RenderAvatar from '@/@core/components/avatar';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import ConfirmDialog from '@/@core/components/dialogs/ConfirmDialog';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import { ListAddButton } from '@/@core/components/toolbar';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import { FONT_WEIGHTS, MOTION_TRANSITION, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import {
  type AccountSecurityPolicy,
  useLockUser,
  useRequirePasswordChange,
  useUnlockUser,
  useUpdateUser,
} from '@/hooks/queries/useUsers';
import { readNonNegativeIntParam, readUrlSearchParams, useSyncUrlParams } from '@/hooks/use-url-filter-sync';
import { useUserProfileHref } from '@/hooks/use-user-profile-href';
import { queryKeys } from '@/libs/react-query/queryKeys';
import ResetPasswordDialog from '../view/components/reset-password-dialog';
import SecurityResetDialogs from '../view/components/SecurityResetDialogs';
import { useSecurityReset } from '../view/hooks/useSecurityReset';
import AccountSecurityPolicyDialog from './account-security-policy-dialog';
import UserFormDialog from './user-form-dialog';
import UserRowActions, { type UserAccountState, type UserDirectoryRow } from './user-row-actions';

interface UserSummaryCounts {
  total: number;
  active: number;
  locked: number;
  inactive: number;
  mustChangePassword: number;
}

interface UserList {
  rows: UserDirectoryRow[];
  total: number;
  summary?: UserSummaryCounts;
  policy?: AccountSecurityPolicy;
}

const ROLE_ICON_PROPS = { size: 15, strokeWidth: 1.75 } as const;

const ROLE_META: Record<string, { label: string; icon: ReactNode; color: string }> = {
  Admin: {
    label: 'ผู้ดูแลระบบ',
    icon: <ShieldCheck {...ROLE_ICON_PROPS} />,
    color: 'primary.main',
  },
  Executive: {
    label: 'ผู้บริหาร',
    icon: <Landmark {...ROLE_ICON_PROPS} />,
    color: 'info.main',
  },
  Teacher: {
    label: 'ครู',
    icon: <GraduationCap {...ROLE_ICON_PROPS} />,
    color: 'text.secondary',
  },
  Student: {
    label: 'นักเรียน',
    icon: <BookOpen {...ROLE_ICON_PROPS} />,
    color: 'text.secondary',
  },
  Parent: {
    label: 'ผู้ปกครอง',
    icon: <Users {...ROLE_ICON_PROPS} />,
    color: 'text.secondary',
  },
  User: {
    label: 'ผู้ใช้งาน',
    icon: <UserRound {...ROLE_ICON_PROPS} />,
    color: 'text.secondary',
  },
};

const ROLE_OPTIONS = Object.entries(ROLE_META).map(([value, meta]) => ({
  value,
  label: meta.label,
  icon: (
    <Box component='span' sx={{ display: 'inline-flex', color: meta.color }}>
      {meta.icon}
    </Box>
  ),
}));
const STATUS_OPTIONS = [
  {
    value: 'active',
    label: 'ใช้งานอยู่',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'success.main' }}>
        <CircleCheck {...ROLE_ICON_PROPS} />
      </Box>
    ),
  },
  {
    value: 'must_change_password',
    label: 'รอเปลี่ยนรหัสผ่าน',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'warning.main' }}>
        <KeyRound {...ROLE_ICON_PROPS} />
      </Box>
    ),
  },
  {
    value: 'locked',
    label: 'ถูกล็อก',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'error.main' }}>
        <Lock {...ROLE_ICON_PROPS} />
      </Box>
    ),
  },
  {
    value: 'inactive',
    label: 'ระงับบัญชี',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'error.main' }}>
        <Ban {...ROLE_ICON_PROPS} />
      </Box>
    ),
  },
];
const SECURITY_OPTIONS = [
  {
    value: 'mfa',
    label: 'เปิด MFA',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'success.main' }}>
        <ShieldCheck {...ROLE_ICON_PROPS} />
      </Box>
    ),
  },
  {
    value: 'no_mfa',
    label: 'ยังไม่เปิด MFA',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'text.secondary' }}>
        <ShieldOff {...ROLE_ICON_PROPS} />
      </Box>
    ),
  },
  {
    value: 'passkey',
    label: 'มี Passkey',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'info.main' }}>
        <Fingerprint {...ROLE_ICON_PROPS} />
      </Box>
    ),
  },
];

const WARN_DAYS_BEFORE_LOCK = 14;
const THAI_DATE_FORMATTER = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});
const THAI_NUMBER_FORMATTER = new Intl.NumberFormat('th-TH');

const formatLastLoginDate = (date: Date): string =>
  Number.isNaN(date.getTime()) ? '-' : THAI_DATE_FORMATTER.format(date);

const formatInactiveDays = (days: number): string =>
  days === 0 ? 'วันนี้' : `${THAI_NUMBER_FORMATTER.format(days)} วันที่แล้ว`;

const fullName = (row: UserDirectoryRow): string =>
  [row.account?.firstName, row.account?.lastName].filter(Boolean).join(' ');

const getApiError = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback;
  }
  return (error as { message?: string } | null)?.message || fallback;
};

const getAccountState = (row: UserDirectoryRow): UserAccountState => {
  if (row.accountState) return row.accountState;
  if (row.status?.toLowerCase() === 'inactive') return 'suspended';
  if (row.lockedAt) {
    return row.lockedReason === 'inactivity' ? 'locked_inactivity' : 'locked_admin';
  }
  if (row.mustChangePassword) return 'must_change_password';
  return 'active';
};

const UserStatusCell = ({ row }: { row: UserDirectoryRow }) => {
  const state = getAccountState(row);
  if (state === 'suspended') {
    return <StatusBadge compact tone='error' label='ระงับบัญชี' icon={<Ban />} />;
  }
  if (state === 'locked_inactivity') {
    return <StatusBadge compact tone='error' label='ถูกล็อก (ไม่ใช้งาน)' icon={<Lock />} />;
  }
  if (state === 'locked_admin') {
    return <StatusBadge compact tone='error' label='ถูกล็อก (ผู้ดูแล)' icon={<Lock />} />;
  }
  if (state === 'must_change_password') {
    return <StatusBadge compact tone='warning' label='รอเปลี่ยนรหัสผ่าน' icon={<KeyRound />} />;
  }
  return <StatusBadge compact tone='success' label='ใช้งานอยู่' />;
};

const UserLastLoginCell = ({
  row,
  policy,
}: {
  row: UserDirectoryRow;
  policy?: AccountSecurityPolicy;
}) => {
  if (!row.lastLoginAt) {
    return (
      <Typography variant='body2' color='text.disabled'>
        ยังไม่เคยเข้าใช้
      </Typography>
    );
  }
  const date = new Date(row.lastLoginAt);
  const days = row.inactiveDays ?? null;
  const nearLock =
    Boolean(policy?.inactiveLockEnabled && policy.inactiveLockDays > 0 && !row.lockedAt && days !== null) &&
    days! >= Math.max(0, (policy?.inactiveLockDays ?? 30) - WARN_DAYS_BEFORE_LOCK);
  return (
    <Stack spacing={0} sx={{ lineHeight: 1.25 }}>
      <Typography variant='body2' color='text.primary' noWrap>
        {formatLastLoginDate(date)}
      </Typography>
      {days !== null && (
        <Typography variant='caption' color={row.lockedAt ? 'error.main' : nearLock ? 'warning.main' : 'text.secondary'}>
          {formatInactiveDays(days)}
        </Typography>
      )}
    </Stack>
  );
};

const UserSecurityCell = ({ row }: { row: UserDirectoryRow }) => {
  const hasMfa = row.authUser?.twoFactorEnabled === true;
  const passkeyCount = row.authUser?._count?.passkeys ?? 0;

  if (!hasMfa && passkeyCount === 0) {
    return (
      <Typography variant='body2' color='text.disabled'>
        ยังไม่ได้ตั้งค่า
      </Typography>
    );
  }

  return (
    <Stack direction='row' spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
      {hasMfa && <StatusBadge compact tone='success' label='MFA' />}
      {passkeyCount > 0 && <StatusBadge compact tone='info' label={`Passkey ${passkeyCount}`} />}
    </Stack>
  );
};

const UserSummaryStrip = ({
  summary,
  policy,
  isLoading,
  activeStatus,
  onSelectStatus,
}: {
  summary?: UserSummaryCounts;
  policy?: AccountSecurityPolicy;
  isLoading: boolean;
  activeStatus: string;
  onSelectStatus: (status: string) => void;
}) => {
  if (isLoading) {
    return (
      <Skeleton
        role='status'
        aria-label='กำลังโหลดสรุปสถานะผู้ใช้งาน'
        variant='rounded'
        height={64}
        sx={{ mb: 2.5, width: '100%', borderRadius: SHAPE_TOKENS.surface }}
      />
    );
  }
  if (!summary) return null;

  const items = [
    { key: '', label: 'ทั้งหมด', value: summary.total, color: 'text.primary' },
    { key: 'active', label: 'ใช้งานอยู่', value: summary.active, color: 'success.main' },
    {
      key: 'must_change_password',
      label: 'รอเปลี่ยนรหัสผ่าน',
      value: summary.mustChangePassword,
      color: 'warning.main',
    },
    { key: 'locked', label: 'ถูกล็อก', value: summary.locked, color: 'error.main' },
    { key: 'inactive', label: 'ระงับบัญชี', value: summary.inactive, color: 'text.secondary' },
  ];

  return (
    <Box sx={{ mb: 2.5 }}>
      <Box
        role='group'
        aria-label='สรุปสถานะผู้ใช้งาน'
        sx={(theme) => ({
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(3, minmax(0, 1fr))',
            md: 'repeat(5, minmax(0, 1fr))',
          },
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: SHAPE_TOKENS.surface,
          overflow: 'hidden',
        })}
      >
        {items.map((item, index) => {
          const isSelected = activeStatus === item.key;
          return (
            <Box
              key={item.key || 'all'}
              component='button'
              type='button'
              aria-pressed={isSelected}
              onClick={() => onSelectStatus(item.key)}
              sx={(theme) => ({
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 0.25,
                px: 3,
                py: 1.75,
                border: 0,
                borderRight: { md: index < items.length - 1 ? `1px solid ${theme.palette.divider}` : 'none' },
                borderBottom: { xs: `1px solid ${theme.palette.divider}`, md: 'none' },
                bgcolor: isSelected ? 'action.hover' : 'transparent',
                color: 'inherit',
                font: 'inherit',
                textAlign: 'left',
                cursor: 'pointer',
                transition: `background-color ${MOTION_TRANSITION.control}`,
                '&:hover': { bgcolor: 'action.hover' },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: -2,
                },
              })}
            >
              <Typography
                variant='caption'
                sx={{
                  color: isSelected ? 'text.primary' : 'text.secondary',
                  fontWeight: isSelected ? FONT_WEIGHTS.semibold : FONT_WEIGHTS.regular,
                }}
              >
                {item.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: '1.125rem',
                  lineHeight: 1.3,
                  fontWeight: FONT_WEIGHTS.semibold,
                  color: item.color,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {item.value.toLocaleString('th-TH')}
              </Typography>
            </Box>
          );
        })}
      </Box>
      {policy && (
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1 }}>
          {policy.inactiveLockEnabled
            ? `กฎปัจจุบัน: ล็อกอัตโนมัติเมื่อไม่ใช้งานเกิน ${policy.inactiveLockDays} วัน`
            : 'กฎปัจจุบัน: ปิดการล็อกอัตโนมัติเมื่อไม่ใช้งาน'}
        </Typography>
      )}
    </Box>
  );
};

const UserListTools = ({
  isError,
  isLoading,
  isFiltered,
  total,
  onOpenPolicy,
  onAdd,
}: {
  isError: boolean;
  isLoading: boolean;
  isFiltered: boolean;
  total?: number;
  onOpenPolicy: () => void;
  onAdd: () => void;
}) => (
  <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
    {!isError &&
      (isLoading ? (
        <Skeleton role='status' aria-label='กำลังโหลดจำนวนผู้ใช้งาน' width={120} height={24} />
      ) : (
        <Typography variant='body2' color='text.secondary' aria-live='polite' sx={{ mr: 0.5 }}>
          {isFiltered ? 'พบ' : 'ทั้งหมด'} {total?.toLocaleString('th-TH')} บัญชี
        </Typography>
      ))}
    <Button
      id='user-security-policy-button'
      size='small'
      variant='outlined'
      color='secondary'
      startIcon={<ShieldCheck size={16} />}
      onClick={onOpenPolicy}
    >
      กฎล็อกบัญชี
    </Button>
    <ListAddButton permission='accounts.create' id='add-user-button' onClick={onAdd}>
      เพิ่มผู้ใช้งาน
    </ListAddButton>
  </Stack>
);

const UserRoleCell = ({ role }: { role: string }) => {
  const meta = ROLE_META[role];
  if (!meta) {
    return (
      <Typography variant='body2' color='text.primary' noWrap>
        {role}
      </Typography>
    );
  }
  return (
    <Stack direction='row' spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
      <Box component='span' aria-hidden='true' sx={{ display: 'inline-flex', color: meta.color, flexShrink: 0 }}>
        {meta.icon}
      </Box>
      <Typography variant='body2' color='text.primary' noWrap>
        {meta.label}
      </Typography>
    </Stack>
  );
};

const UserIdentityCell = ({ row }: { row: UserDirectoryRow }) => {
  const profileHref = useUserProfileHref(row.id, 'users');
  const displayName = fullName(row) || row.username;

  return (
    <Box
      component={Link}
      href={profileHref}
      sx={{
        display: 'flex',
        alignItems: 'center',
        minWidth: 0,
        width: '100%',
        textDecoration: 'none',
        color: 'inherit',
        '&:hover [data-user-display-name]': {
          color: 'primary.main',
          textDecoration: 'underline',
        },
      }}
    >
      <RenderAvatar
        row={{
          id: row.id,
          firstName: row.account?.firstName || row.username,
          lastName: row.account?.lastName || '',
          avatar: row.account?.avatar || '',
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          data-user-display-name
          noWrap
          title={displayName}
          sx={{
            fontSize: TYPE_SCALE.body.size,
            fontWeight: FONT_WEIGHTS.medium,
            color: 'text.primary',
            lineHeight: 1.35,
          }}
        >
          {displayName}
        </Typography>
        <Typography
          noWrap
          title={row.username}
          sx={{
            fontSize: TYPE_SCALE.label.size,
            color: 'text.secondary',
            lineHeight: 1.3,
          }}
        >
          @{row.username}
        </Typography>
      </Box>
    </Box>
  );
};

const getUserColumns = (
  policy: AccountSecurityPolicy | undefined,
  handlers: {
    onEdit: (user: UserDirectoryRow) => void;
    onToggleStatus: (user: UserDirectoryRow) => void;
    onResetPassword: (user: UserDirectoryRow) => void;
    onResetMfa: (user: UserDirectoryRow) => void;
    onResetPasskey: (user: UserDirectoryRow) => void;
    onUnlock: (user: UserDirectoryRow) => void;
    onLock: (user: UserDirectoryRow) => void;
    onRequirePasswordChange: (user: UserDirectoryRow) => void;
  },
): GridColDef<UserDirectoryRow>[] => [
  {
    field: 'username',
    headerName: 'ผู้ใช้งาน',
    flex: 1.4,
    minWidth: 230,
    renderCell: ({ row }) => <UserIdentityCell row={row} />,
  },
  {
    field: 'role',
    headerName: 'บทบาท',
    flex: 0.65,
    minWidth: 130,
    renderCell: ({ row }) => <UserRoleCell role={row.role} />,
  },
  {
    field: 'accountState',
    headerName: 'สถานะ',
    flex: 0.8,
    minWidth: 165,
    renderCell: ({ row }) => <UserStatusCell row={row} />,
  },
  {
    field: 'lastLoginAt',
    headerName: 'ใช้งานล่าสุด',
    flex: 0.75,
    minWidth: 135,
    renderCell: ({ row }) => <UserLastLoginCell row={row} policy={policy} />,
  },
  {
    field: 'security',
    headerName: 'ความปลอดภัย',
    flex: 0.8,
    minWidth: 150,
    renderCell: ({ row }) => <UserSecurityCell row={row} />,
  },
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: ({ row }) => (
      <UserRowActions
        row={row}
        displayName={fullName(row) || row.username}
        onEdit={handlers.onEdit}
        onToggleStatus={handlers.onToggleStatus}
        onResetPassword={handlers.onResetPassword}
        onResetMfa={handlers.onResetMfa}
        onResetPasskey={handlers.onResetPasskey}
        onUnlock={handlers.onUnlock}
        onLock={handlers.onLock}
        onRequirePasswordChange={handlers.onRequirePasswordChange}
      />
    ),
  },
];

const UserStatusConfirmDialog = ({
  target,
  isPending,
  onConfirm,
  onClose,
}: {
  target: UserDirectoryRow | null;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) => {
  const isSuspending = target?.status?.toLowerCase() !== 'inactive';
  return (
    <ConfirmDialog
      open={Boolean(target)}
      options={{
        title: isSuspending ? `ระงับบัญชี ${target?.username}` : `เปิดใช้งานบัญชี ${target?.username}`,
        message: isSuspending
          ? 'ผู้ใช้รายนี้จะถูกออกจากระบบทันทีและไม่สามารถเข้าสู่ระบบได้จนกว่าจะเปิดใช้งานอีกครั้ง'
          : 'ผู้ใช้รายนี้จะสามารถเข้าสู่ระบบได้ตามปกติอีกครั้ง',
        severity: isSuspending ? 'warning' : 'info',
        confirmText: isSuspending ? 'ยืนยันระงับบัญชี' : 'ยืนยันเปิดใช้งาน',
        cancelText: 'ยกเลิก',
      }}
      isConfirming={isPending}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
};

const UnlockUserDialog = ({
  target,
  isPending,
  onConfirm,
  onClose,
}: {
  target: UserDirectoryRow | null;
  isPending: boolean;
  onConfirm: (requirePasswordChange: boolean) => void;
  onClose: () => void;
}) => {
  const [requirePasswordChange, setRequirePasswordChange] = useState(false);

  const handleClose = () => {
    if (isPending) return;
    setRequirePasswordChange(false);
    onClose();
  };

  return (
    <Dialog
      fullWidth
      maxWidth='xs'
      open={Boolean(target)}
      onClose={ignoreBackdropClose(handleClose)}
      aria-labelledby='user-unlock-dialog-title'
    >
      <AppDialogTitle
        id='user-unlock-dialog-title'
        title={`ปลดล็อกบัญชี ${target?.username ?? ''}`}
        description='ระบบจะปลดล็อกบัญชีและรีเซ็ตการนับวันไม่ใช้งานเริ่มต้นใหม่ตั้งแต่วันนี้'
        onClose={handleClose}
        closeId='user-unlock-close-btn'
        isCloseDisabled={isPending}
      />
      <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 3, pb: 3 }}>
        <FormControlLabel
          control={
            <Checkbox
              id='user-unlock-require-password'
              checked={requirePasswordChange}
              disabled={isPending}
              onChange={(event) => setRequirePasswordChange(event.target.checked)}
            />
          }
          label='บังคับให้เปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งถัดไป'
        />
      </DialogContent>
      <DialogActions sx={{ borderTop: 1, borderColor: 'divider', px: 5, py: 3 }}>
        <Button id='user-unlock-cancel-btn' color='secondary' onClick={handleClose} disabled={isPending}>
          ยกเลิก
        </Button>
        <Button
          id='user-unlock-confirm-btn'
          variant='contained'
          disabled={isPending}
          startIcon={isPending ? <CircularProgress size={16} color='inherit' /> : undefined}
          onClick={() => onConfirm(requirePasswordChange)}
        >
          ยืนยันปลดล็อก
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const LockUserDialog = ({
  target,
  isPending,
  onConfirm,
  onClose,
}: {
  target: UserDirectoryRow | null;
  isPending: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) => {
  const [reason, setReason] = useState('');

  const handleClose = () => {
    if (isPending) return;
    setReason('');
    onClose();
  };

  return (
    <Dialog
      fullWidth
      maxWidth='xs'
      open={Boolean(target)}
      onClose={ignoreBackdropClose(handleClose)}
      aria-labelledby='user-lock-dialog-title'
    >
      <AppDialogTitle
        id='user-lock-dialog-title'
        title={`ล็อกบัญชี ${target?.username ?? ''}`}
        description='ผู้ใช้จะถูกออกจากระบบทันทีและต้องติดต่อผู้ดูแลระบบเพื่อปลดล็อก'
        onClose={handleClose}
        closeId='user-lock-close-btn'
        isCloseDisabled={isPending}
      />
      <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 3.5, pb: 3.5 }}>
        <AppTextField
          id='user-lock-reason'
          label='เหตุผลการล็อก (ไม่บังคับ)'
          placeholder='เช่น ตรวจสอบการใช้งานผิดปกติ'
          size='small'
          value={reason}
          disabled={isPending}
          slotProps={{ htmlInput: { maxLength: 200 } }}
          onChange={(event) => setReason(event.target.value)}
        />
      </DialogContent>
      <DialogActions sx={{ borderTop: 1, borderColor: 'divider', px: 5, py: 3 }}>
        <Button id='user-lock-cancel-btn' color='secondary' onClick={handleClose} disabled={isPending}>
          ยกเลิก
        </Button>
        <Button
          id='user-lock-confirm-btn'
          variant='contained'
          color='error'
          disabled={isPending}
          startIcon={isPending ? <CircularProgress size={16} color='inherit' /> : undefined}
          onClick={() => onConfirm(reason.trim())}
        >
          ยืนยันล็อกบัญชี
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const UserListDialogs = ({
  formState,
  onCloseForm,
  policyOpen,
  onClosePolicy,
  passwordTarget,
  onClosePassword,
  unlockTarget,
  isUnlockPending,
  onConfirmUnlock,
  onCloseUnlock,
  lockTarget,
  isLockPending,
  onConfirmLock,
  onCloseLock,
  forcePasswordTarget,
  isForcePasswordPending,
  onConfirmForcePassword,
  onCloseForcePassword,
  statusTarget,
  isStatusPending,
  onConfirmStatus,
  onCloseStatus,
  resetTargetType,
  resetDisplayName,
  isResettingMfa,
  isResettingPasskey,
  onConfirmReset,
  onCloseReset,
}: {
  formState: { open: boolean; editing: UserDirectoryRow | null };
  onCloseForm: () => void;
  policyOpen: boolean;
  onClosePolicy: () => void;
  passwordTarget: UserDirectoryRow | null;
  onClosePassword: () => void;
  unlockTarget: UserDirectoryRow | null;
  isUnlockPending: boolean;
  onConfirmUnlock: (requireChange: boolean) => void;
  onCloseUnlock: () => void;
  lockTarget: UserDirectoryRow | null;
  isLockPending: boolean;
  onConfirmLock: (reason: string) => void;
  onCloseLock: () => void;
  forcePasswordTarget: UserDirectoryRow | null;
  isForcePasswordPending: boolean;
  onConfirmForcePassword: () => Promise<void>;
  onCloseForcePassword: () => void;
  statusTarget: UserDirectoryRow | null;
  isStatusPending: boolean;
  onConfirmStatus: () => void;
  onCloseStatus: () => void;
  resetTargetType: 'mfa' | 'passkey' | undefined;
  resetDisplayName: string;
  isResettingMfa: boolean;
  isResettingPasskey: boolean;
  onConfirmReset: () => Promise<void>;
  onCloseReset: () => void;
}) => (
  <>
    {formState.open && (
      <UserFormDialog
        key={formState.editing?.id ?? 'create'}
        open
        editingUser={formState.editing}
        onClose={onCloseForm}
      />
    )}
    <AccountSecurityPolicyDialog open={policyOpen} onClose={onClosePolicy} />
    <ResetPasswordDialog
      open={Boolean(passwordTarget)}
      userId={passwordTarget?.id ?? ''}
      username={passwordTarget?.username}
      onClose={onClosePassword}
    />
    <UnlockUserDialog
      target={unlockTarget}
      isPending={isUnlockPending}
      onConfirm={onConfirmUnlock}
      onClose={onCloseUnlock}
    />
    <LockUserDialog
      target={lockTarget}
      isPending={isLockPending}
      onConfirm={onConfirmLock}
      onClose={onCloseLock}
    />
    <ConfirmDialog
      open={Boolean(forcePasswordTarget)}
      options={{
        title: `บังคับเปลี่ยนรหัสผ่าน ${forcePasswordTarget?.username ?? ''}`,
        message: 'ผู้ใช้จะถูกออกจากระบบทันที และต้องเปลี่ยนรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งถัดไป',
        severity: 'warning',
        confirmText: 'ยืนยัน',
        cancelText: 'ยกเลิก',
      }}
      isConfirming={isForcePasswordPending}
      onConfirm={onConfirmForcePassword}
      onClose={onCloseForcePassword}
    />
    <UserStatusConfirmDialog
      target={statusTarget}
      isPending={isStatusPending}
      onConfirm={onConfirmStatus}
      onClose={onCloseStatus}
    />
    <SecurityResetDialogs
      idPrefix='user'
      subject='ผู้ใช้'
      openType={resetTargetType}
      mfaTitle={`รีเซ็ต MFA ของ ${resetDisplayName}`}
      passkeyTitle={`รีเซ็ต Passkey ของ ${resetDisplayName}`}
      isResettingMfa={isResettingMfa}
      isResettingPasskey={isResettingPasskey}
      onConfirm={onConfirmReset}
      onClose={onCloseReset}
    />
  </>
);

const UserListResults = ({
  isError,
  isLoading,
  isFiltered,
  rows,
  columns,
  total,
  paginationModel,
  onPaginationModelChange,
  onRetry,
}: {
  isError: boolean;
  isLoading: boolean;
  isFiltered: boolean;
  rows: UserDirectoryRow[];
  columns: GridColDef[];
  total: number;
  paginationModel: { page: number; pageSize: number };
  onPaginationModelChange: (model: { page: number; pageSize: number }) => void;
  onRetry: () => void;
}) => {
  if (isError) {
    return (
      <Alert severity='error' action={<Button onClick={onRetry}>ลองอีกครั้ง</Button>}>
        โหลดรายชื่อผู้ใช้งานไม่สำเร็จ
      </Alert>
    );
  }
  return (
    <Box sx={{ minWidth: 0 }}>
      <AppDataGrid
        fillHeight
        card={{ subtitle: ['role', 'accountState', 'lastLoginAt'] }}
        aria-label='รายชื่อผู้ใช้งาน'
        loading={isLoading}
        rows={rows}
        columns={columns}
        disableColumnSorting
        disableColumnFilter
        paginationMode='server'
        paginationModel={paginationModel}
        rowCount={total}
        pageSizeOptions={[25, 50, 100]}
        onPaginationModelChange={onPaginationModelChange}
        localeText={{
          ...THAI_GRID_PAGINATION,
          noRowsLabel: isFiltered ? 'ไม่พบผู้ใช้งาน ลองเปลี่ยนคำค้นหาหรือล้างตัวกรอง' : 'ไม่พบผู้ใช้งาน',
        }}
      />
    </Box>
  );
};

interface UserFiltersState {
  q: string;
  role: string;
  status: string;
  security: string;
  page: number;
  pageSize: number;
}

const useUserListFilters = () => {
  const [search, setSearch] = useState(() => readUrlSearchParams().get('q') ?? '');
  const [filters, setFilters] = useState<UserFiltersState>(() => {
    const params = readUrlSearchParams();
    return {
      q: (params.get('q') ?? '').trim(),
      role: params.get('role') ?? '',
      status: params.get('status') ?? '',
      security: params.get('security') ?? '',
      page: readNonNegativeIntParam('page', 0),
      pageSize: readNonNegativeIntParam('pageSize', 25) || 25,
    };
  });

  useSyncUrlParams({
    q: search.trim() || null,
    role: filters.role || null,
    status: filters.status || null,
    security: filters.security || null,
    page: filters.page > 0 ? filters.page : null,
    pageSize: filters.pageSize !== 25 ? filters.pageSize : null,
  });

  useEffect(() => {
    const next = search.trim();
    if (next === filters.q) return;
    const timer = window.setTimeout(() => setFilters((current) => ({ ...current, q: next, page: 0 })), 250);
    return () => window.clearTimeout(timer);
  }, [search, filters.q]);

  const resetFilters = () => {
    setSearch('');
    setFilters((current) => ({ ...current, q: '', role: '', status: '', security: '', page: 0 }));
  };

  return { search, setSearch, filters, setFilters, resetFilters };
};

const UserListFilterSection = ({
  search,
  filters,
  isError,
  isLoading,
  isFiltered,
  total,
  onSearchChange,
  onFilterChange,
  onReset,
  onOpenPolicy,
  onAdd,
}: {
  search: string;
  filters: UserFiltersState;
  isError: boolean;
  isLoading: boolean;
  isFiltered: boolean;
  total?: number;
  onSearchChange: (value: string) => void;
  onFilterChange: (patch: Partial<UserFiltersState>) => void;
  onReset: () => void;
  onOpenPolicy: () => void;
  onAdd: () => void;
}) => {
  const hasAnyFilter = Boolean(search || filters.role || filters.status || filters.security);
  return (
    <ListFilterBar
      id='user-list-filter'
      tools={
        <UserListTools
          isError={isError}
          isLoading={isLoading}
          isFiltered={isFiltered}
          total={total}
          onOpenPolicy={onOpenPolicy}
          onAdd={onAdd}
        />
      }
      onReset={hasAnyFilter ? onReset : undefined}
    >
      <ListSearchField
        id='user-search'
        label='ค้นหาผู้ใช้งาน'
        placeholder='ชื่อผู้ใช้งาน ชื่อ หรือนามสกุล'
        value={search}
        onChange={(value) => onSearchChange(value.slice(0, 100))}
      />
      <FacetFilter
        id='user-role'
        label='บทบาท'
        options={ROLE_OPTIONS}
        single
        value={filters.role ? [filters.role] : []}
        onChange={([selectedRole = '']) => onFilterChange({ role: selectedRole, page: 0 })}
      />
      <FacetFilter
        id='user-status'
        label='สถานะ'
        options={STATUS_OPTIONS}
        single
        value={filters.status ? [filters.status] : []}
        onChange={([selectedStatus = '']) => onFilterChange({ status: selectedStatus, page: 0 })}
      />
      <FacetFilter
        id='user-security'
        label='ความปลอดภัย'
        options={SECURITY_OPTIONS}
        single
        value={filters.security ? [filters.security] : []}
        onChange={([selectedSecurity = '']) => onFilterChange({ security: selectedSecurity, page: 0 })}
      />
    </ListFilterBar>
  );
};

const UserListPage = () => {
  const [formState, setFormState] = useState<{ open: boolean; editing: UserDirectoryRow | null }>({
    open: false,
    editing: null,
  });
  const [policyOpen, setPolicyOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<UserDirectoryRow | null>(null);
  const [unlockTarget, setUnlockTarget] = useState<UserDirectoryRow | null>(null);
  const [lockTarget, setLockTarget] = useState<UserDirectoryRow | null>(null);
  const [forcePasswordTarget, setForcePasswordTarget] = useState<UserDirectoryRow | null>(null);
  const [passwordTarget, setPasswordTarget] = useState<UserDirectoryRow | null>(null);
  const updateUser = useUpdateUser();
  const unlockUser = useUnlockUser();
  const lockUser = useLockUser();
  const requirePasswordChange = useRequirePasswordChange();
  const { resetTarget, openMfaReset, openPasskeyReset, closeReset, confirmReset, isResettingMfa, isResettingPasskey } =
    useSecurityReset<UserDirectoryRow>();
  const resetDisplayName = resetTarget ? fullName(resetTarget.account) || resetTarget.account.username : '';

  const { search, setSearch, filters, setFilters, resetFilters } = useUserListFilters();
  const { q, role, status, security, page, pageSize } = filters;
  const isFiltered = Boolean(q || role || status || security);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.users.list(filters),
    queryFn: async ({ signal }) =>
      (
        await httpClient.get<UserList>(authConfig.userEndpoint!, {
          params: {
            q,
            role: role || undefined,
            status: status || undefined,
            security: security || undefined,
            skip: page * pageSize,
            take: pageSize,
          },
          signal,
        })
      ).data,
  });

  const columns = useMemo(
    () =>
      getUserColumns(data?.policy, {
        onEdit: (user) => setFormState({ open: true, editing: user }),
        onToggleStatus: setStatusTarget,
        onResetPassword: setPasswordTarget,
        onResetMfa: openMfaReset,
        onResetPasskey: openPasskeyReset,
        onUnlock: setUnlockTarget,
        onLock: setLockTarget,
        onRequirePasswordChange: setForcePasswordTarget,
      }),
    [data?.policy, openMfaReset, openPasskeyReset],
  );

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status?.toLowerCase() === 'inactive' ? 'active' : 'inactive';
    try {
      await updateUser.mutateAsync({ id: statusTarget.id, status: nextStatus });
      toast.success(nextStatus === 'inactive' ? 'ระงับบัญชีเรียบร้อยแล้ว' : 'เปิดใช้งานบัญชีเรียบร้อยแล้ว');
      setStatusTarget(null);
    } catch (error) {
      toast.error(getApiError(error, 'อัปเดตสถานะบัญชีไม่สำเร็จ'));
    }
  };

  const handleConfirmUnlock = async (requireChange: boolean) => {
    if (!unlockTarget) return;
    try {
      await unlockUser.mutateAsync({ id: unlockTarget.id, requirePasswordChange: requireChange });
      toast.success(
        requireChange ? 'ปลดล็อกบัญชีและตั้งค่าให้เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' : 'ปลดล็อกบัญชีเรียบร้อยแล้ว',
      );
      setUnlockTarget(null);
    } catch (error) {
      toast.error(getApiError(error, 'ปลดล็อกบัญชีไม่สำเร็จ'));
    }
  };

  const handleConfirmLock = async (reason: string) => {
    if (!lockTarget) return;
    try {
      await lockUser.mutateAsync({ id: lockTarget.id, reason: reason || undefined });
      toast.success('ล็อกบัญชีเรียบร้อยแล้ว');
      setLockTarget(null);
    } catch (error) {
      toast.error(getApiError(error, 'ล็อกบัญชีไม่สำเร็จ'));
    }
  };

  const handleConfirmRequirePasswordChange = async () => {
    if (!forcePasswordTarget) return;
    try {
      await requirePasswordChange.mutateAsync(forcePasswordTarget.id);
      toast.success('ตั้งค่าให้เปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งถัดไปเรียบร้อยแล้ว');
      setForcePasswordTarget(null);
    } catch (error) {
      toast.error(getApiError(error, 'ตั้งค่าบังคับเปลี่ยนรหัสผ่านไม่สำเร็จ'));
    }
  };

  return (
    <Box sx={{ minWidth: 0 }}>
      {!isError && (
        <UserSummaryStrip
          summary={data?.summary}
          policy={data?.policy}
          isLoading={isLoading}
          activeStatus={status}
          onSelectStatus={(nextStatus) => setFilters((current) => ({ ...current, status: nextStatus, page: 0 }))}
        />
      )}
      <UserListFilterSection
        search={search}
        filters={filters}
        isError={isError}
        isLoading={isLoading}
        isFiltered={isFiltered}
        total={data?.total}
        onSearchChange={setSearch}
        onFilterChange={(patch) => setFilters((current) => ({ ...current, ...patch }))}
        onReset={resetFilters}
        onOpenPolicy={() => setPolicyOpen(true)}
        onAdd={() => setFormState({ open: true, editing: null })}
      />
      <UserListResults
        isError={isError}
        isLoading={isLoading}
        isFiltered={isFiltered}
        rows={data?.rows ?? []}
        columns={columns as GridColDef[]}
        total={data?.total ?? 0}
        paginationModel={{ page, pageSize }}
        onPaginationModelChange={(model) => setFilters({ ...filters, ...model })}
        onRetry={() => void refetch()}
      />
      <UserListDialogs
        formState={formState}
        onCloseForm={() => setFormState((current) => ({ ...current, open: false }))}
        policyOpen={policyOpen}
        onClosePolicy={() => setPolicyOpen(false)}
        passwordTarget={passwordTarget}
        onClosePassword={() => setPasswordTarget(null)}
        unlockTarget={unlockTarget}
        isUnlockPending={unlockUser.isPending}
        onConfirmUnlock={(requireChange) => void handleConfirmUnlock(requireChange)}
        onCloseUnlock={() => setUnlockTarget(null)}
        lockTarget={lockTarget}
        isLockPending={lockUser.isPending}
        onConfirmLock={(reason) => void handleConfirmLock(reason)}
        onCloseLock={() => setLockTarget(null)}
        forcePasswordTarget={forcePasswordTarget}
        isForcePasswordPending={requirePasswordChange.isPending}
        onConfirmForcePassword={handleConfirmRequirePasswordChange}
        onCloseForcePassword={() => setForcePasswordTarget(null)}
        statusTarget={statusTarget}
        isStatusPending={updateUser.isPending}
        onConfirmStatus={() => void handleConfirmStatus()}
        onCloseStatus={() => setStatusTarget(null)}
        resetTargetType={resetTarget?.type}
        resetDisplayName={resetDisplayName}
        isResettingMfa={isResettingMfa}
        isResettingPasskey={isResettingPasskey}
        onConfirmReset={confirmReset}
        onCloseReset={closeReset}
      />
    </Box>
  );
};

export default UserListPage;
