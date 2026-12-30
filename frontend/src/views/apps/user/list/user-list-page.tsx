'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { isAxiosError } from 'axios';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import ConfirmDialog from '@/@core/components/dialogs/ConfirmDialog';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import { ListAddButton } from '@/@core/components/toolbar';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { useUpdateUser } from '@/hooks/queries/useUsers';
import { queryKeys } from '@/libs/react-query/queryKeys';
import ResetPasswordDialog from '../view/components/reset-password-dialog';
import SecurityResetDialogs from '../view/components/SecurityResetDialogs';
import { useSecurityReset } from '../view/hooks/useSecurityReset';
import UserFormDialog from './user-form-dialog';
import UserRowActions, { type UserDirectoryRow } from './user-row-actions';

interface UserList {
  rows: UserDirectoryRow[];
  total: number;
}

const roles: Record<string, string> = {
  Admin: 'ผู้ดูแลระบบ',
  Teacher: 'ครู',
  Student: 'นักเรียน',
  Parent: 'ผู้ปกครอง',
  User: 'ผู้ใช้งาน',
};
const ROLE_OPTIONS = Object.entries(roles).map(([value, label]) => ({ value, label }));
const STATUS_OPTIONS = [
  { value: 'active', label: 'ใช้งานอยู่' },
  { value: 'inactive', label: 'ระงับบัญชี' },
];
const SECURITY_OPTIONS = [
  { value: 'mfa', label: 'เปิด MFA' },
  { value: 'no_mfa', label: 'ยังไม่เปิด MFA' },
  { value: 'passkey', label: 'มี Passkey' },
];
const fullName = (row: UserDirectoryRow): string =>
  [row.account?.firstName, row.account?.lastName].filter(Boolean).join(' ');

const getStatusError = (error: unknown): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || 'อัปเดตสถานะบัญชีไม่สำเร็จ';
  }
  return (error as { message?: string } | null)?.message || 'อัปเดตสถานะบัญชีไม่สำเร็จ';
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

const UserListTools = ({
  isError,
  isLoading,
  isFiltered,
  total,
  onAdd,
}: {
  isError: boolean;
  isLoading: boolean;
  isFiltered: boolean;
  total?: number;
  onAdd: () => void;
}) => (
  <Stack direction='row' spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
    {!isError &&
      (isLoading ? (
        <Skeleton role='status' aria-label='กำลังโหลดจำนวนผู้ใช้งาน' width={120} height={24} />
      ) : (
        <Typography variant='body2' color='text.secondary' aria-live='polite'>
          {isFiltered ? 'พบ' : 'ทั้งหมด'} {total?.toLocaleString('th-TH')} บัญชี
        </Typography>
      ))}
    <ListAddButton permission='accounts.create' id='add-user-button' onClick={onAdd}>
      เพิ่มผู้ใช้งาน
    </ListAddButton>
  </Stack>
);

const getUserColumns = (handlers: {
  onEdit: (user: UserDirectoryRow) => void;
  onToggleStatus: (user: UserDirectoryRow) => void;
  onResetPassword: (user: UserDirectoryRow) => void;
  onResetMfa: (user: UserDirectoryRow) => void;
  onResetPasskey: (user: UserDirectoryRow) => void;
}): GridColDef<UserDirectoryRow>[] => [
  {
    field: 'username',
    headerName: 'ชื่อผู้ใช้งาน',
    flex: 0.9,
    minWidth: 150,
    renderCell: ({ row }) => {
      const isInactive = row.status?.toLowerCase() === 'inactive';
      return (
        <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
          <Typography
            component={Link}
            href={`/apps/user/view/${encodeURIComponent(row.id)}?from=users`}
            variant='body2'
            color='primary'
            noWrap
            sx={{ textDecoration: 'none', fontWeight: 500, '&:hover': { textDecoration: 'underline' } }}
          >
            {row.username}
          </Typography>
          {isInactive && <StatusBadge compact tone='error' label='ระงับ' />}
        </Stack>
      );
    },
  },
  {
    field: 'name',
    headerName: 'ชื่อและนามสกุล',
    flex: 1.2,
    minWidth: 175,
    renderCell: ({ row }) => fullName(row) || 'ไม่ระบุชื่อ',
  },
  {
    field: 'role',
    headerName: 'บทบาท',
    flex: 0.65,
    minWidth: 120,
    renderCell: ({ row }) => roles[row.role] ?? row.role,
  },
  {
    field: 'security',
    headerName: 'ความปลอดภัย',
    flex: 0.9,
    minWidth: 165,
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

const UserListPage = () => {
  const [formState, setFormState] = useState<{ open: boolean; editing: UserDirectoryRow | null }>({
    open: false,
    editing: null,
  });
  const [statusTarget, setStatusTarget] = useState<UserDirectoryRow | null>(null);
  const [passwordTarget, setPasswordTarget] = useState<UserDirectoryRow | null>(null);
  const updateUser = useUpdateUser();
  const { resetTarget, openMfaReset, openPasskeyReset, closeReset, confirmReset, isResettingMfa, isResettingPasskey } =
    useSecurityReset<UserDirectoryRow>();
  const resetDisplayName = resetTarget ? fullName(resetTarget.account) || resetTarget.account.username : '';

  const columns = useMemo(
    () =>
      getUserColumns({
        onEdit: (user) => setFormState({ open: true, editing: user }),
        onToggleStatus: setStatusTarget,
        onResetPassword: setPasswordTarget,
        onResetMfa: openMfaReset,
        onResetPasskey: openPasskeyReset,
      }),
    [openMfaReset, openPasskeyReset],
  );

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ q: '', role: '', status: '', security: '', page: 0, pageSize: 25 });
  const { q, role, status, security, page, pageSize } = filters;
  const isFiltered = Boolean(q || role || status || security);

  useEffect(() => {
    const next = search.trim();
    if (next === q) return;
    const timer = window.setTimeout(() => setFilters((current) => ({ ...current, q: next, page: 0 })), 250);
    return () => window.clearTimeout(timer);
  }, [search, q]);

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

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const isCurrentlyInactive = statusTarget.status?.toLowerCase() === 'inactive';
    const nextStatus = isCurrentlyInactive ? 'active' : 'inactive';
    try {
      await updateUser.mutateAsync({ id: statusTarget.id, status: nextStatus });
      toast.success(nextStatus === 'inactive' ? 'ระงับบัญชีเรียบร้อยแล้ว' : 'เปิดใช้งานบัญชีเรียบร้อยแล้ว');
      setStatusTarget(null);
    } catch (error) {
      toast.error(getStatusError(error));
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilters((current) => ({ ...current, q: '', role: '', status: '', security: '', page: 0 }));
  };

  return (
    <Box sx={{ minWidth: 0 }}>
      <ListFilterBar
        id='user-list-filter'
        tools={
          <UserListTools
            isError={isError}
            isLoading={isLoading}
            isFiltered={isFiltered}
            total={data?.total}
            onAdd={() => setFormState({ open: true, editing: null })}
          />
        }
        onReset={search || role || status || security ? handleResetFilters : undefined}
      >
        <ListSearchField
          id='user-search'
          label='ค้นหาผู้ใช้งาน'
          placeholder='ชื่อผู้ใช้งาน ชื่อ หรือนามสกุล'
          value={search}
          onChange={(value) => setSearch(value.slice(0, 100))}
        />
        <FacetFilter
          id='user-role'
          label='บทบาท'
          options={ROLE_OPTIONS}
          single
          value={role ? [role] : []}
          onChange={([selectedRole = '']) => setFilters((current) => ({ ...current, role: selectedRole, page: 0 }))}
        />
        <FacetFilter
          id='user-status'
          label='สถานะ'
          options={STATUS_OPTIONS}
          single
          value={status ? [status] : []}
          onChange={([selectedStatus = '']) =>
            setFilters((current) => ({ ...current, status: selectedStatus, page: 0 }))
          }
        />
        <FacetFilter
          id='user-security'
          label='ความปลอดภัย'
          options={SECURITY_OPTIONS}
          single
          value={security ? [security] : []}
          onChange={([selectedSecurity = '']) =>
            setFilters((current) => ({ ...current, security: selectedSecurity, page: 0 }))
          }
        />
      </ListFilterBar>
      {isError ? (
        <Alert severity='error' action={<Button onClick={() => void refetch()}>ลองอีกครั้ง</Button>}>
          โหลดรายชื่อผู้ใช้งานไม่สำเร็จ
        </Alert>
      ) : (
        <Box sx={{ minWidth: 0 }}>
          <AppDataGrid
            fillHeight
            card={{ subtitle: ['name', 'role', 'security'] }}
            aria-label='รายชื่อผู้ใช้งาน'
            loading={isLoading}
            rows={data?.rows ?? []}
            columns={columns as GridColDef[]}
            disableColumnSorting
            disableColumnFilter
            paginationMode='server'
            paginationModel={{ page, pageSize }}
            rowCount={data?.total ?? 0}
            pageSizeOptions={[25, 50, 100]}
            onPaginationModelChange={(model) => setFilters({ ...filters, ...model })}
            localeText={{
              ...THAI_GRID_PAGINATION,
              noRowsLabel: isFiltered ? 'ไม่พบผู้ใช้งาน ลองเปลี่ยนคำค้นหาหรือล้างตัวกรอง' : 'ไม่พบผู้ใช้งาน',
            }}
          />
        </Box>
      )}
      {formState.open && (
        <UserFormDialog
          key={formState.editing?.id ?? 'create'}
          open
          editingUser={formState.editing}
          onClose={() => setFormState((current) => ({ ...current, open: false }))}
        />
      )}
      <ResetPasswordDialog
        open={Boolean(passwordTarget)}
        userId={passwordTarget?.id ?? ''}
        username={passwordTarget?.username}
        onClose={() => setPasswordTarget(null)}
      />
      <UserStatusConfirmDialog
        target={statusTarget}
        isPending={updateUser.isPending}
        onConfirm={() => void handleConfirmStatus()}
        onClose={() => setStatusTarget(null)}
      />
      <SecurityResetDialogs
        idPrefix='user'
        subject='ผู้ใช้'
        openType={resetTarget?.type}
        mfaTitle={`รีเซ็ต MFA ของ ${resetDisplayName}`}
        passkeyTitle={`รีเซ็ต Passkey ของ ${resetDisplayName}`}
        isResettingMfa={isResettingMfa}
        isResettingPasskey={isResettingPasskey}
        onConfirm={confirmReset}
        onClose={closeReset}
      />
    </Box>
  );
};

export default UserListPage;
