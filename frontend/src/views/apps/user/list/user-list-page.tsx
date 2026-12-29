'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { queryKeys } from '@/libs/react-query/queryKeys';
import ResetPasswordDialog from '../view/components/reset-password-dialog';
import SecurityResetDialogs from '../view/components/SecurityResetDialogs';
import { useSecurityReset } from '../view/hooks/useSecurityReset';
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
const fullName = (row: UserDirectoryRow): string =>
  [row.account?.firstName, row.account?.lastName].filter(Boolean).join(' ');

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

const UserListCount = ({
  isError,
  isLoading,
  isFiltered,
  total,
}: {
  isError: boolean;
  isLoading: boolean;
  isFiltered: boolean;
  total?: number;
}) => {
  if (isError) return null;
  if (isLoading) return <Skeleton role='status' aria-label='กำลังโหลดจำนวนผู้ใช้งาน' width={130} height={24} />;

  return (
    <Typography variant='body2' color='text.secondary' aria-live='polite'>
      {isFiltered ? 'พบ' : 'ทั้งหมด'} {total?.toLocaleString('th-TH')} บัญชี
    </Typography>
  );
};

const getUserColumns = (
  onResetPassword: (user: UserDirectoryRow) => void,
  onResetMfa: (user: UserDirectoryRow) => void,
  onResetPasskey: (user: UserDirectoryRow) => void,
): GridColDef<UserDirectoryRow>[] => [
  {
    field: 'username',
    headerName: 'ชื่อผู้ใช้งาน',
    flex: 0.9,
    minWidth: 150,
    renderCell: ({ row }) => (
      <Typography
        component={Link}
        href={`/apps/user/view/${encodeURIComponent(row.id)}?from=users`}
        variant='body2'
        color='primary'
        sx={{ textDecoration: 'none', fontWeight: 500, '&:hover': { textDecoration: 'underline' } }}
      >
        {row.username}
      </Typography>
    ),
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
        onResetPassword={onResetPassword}
        onResetMfa={onResetMfa}
        onResetPasskey={onResetPasskey}
      />
    ),
  },
];

const UserListPage = () => {
  const [passwordTarget, setPasswordTarget] = useState<UserDirectoryRow | null>(null);
  const { resetTarget, openMfaReset, openPasskeyReset, closeReset, confirmReset, isResettingMfa, isResettingPasskey } =
    useSecurityReset<UserDirectoryRow>();
  const resetDisplayName = resetTarget ? fullName(resetTarget.account) || resetTarget.account.username : '';

  const columns = useMemo(
    () => getUserColumns(setPasswordTarget, openMfaReset, openPasskeyReset),
    [openMfaReset, openPasskeyReset],
  );

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ q: '', role: '', page: 0, pageSize: 25 });
  const { q, role, page, pageSize } = filters;
  const isFiltered = Boolean(q || role);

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
          params: { q, role: role || undefined, skip: page * pageSize, take: pageSize },
          signal,
        })
      ).data,
  });

  const handleResetFilters = () => {
    setSearch('');
    setFilters((current) => ({ ...current, q: '', role: '', page: 0 }));
  };

  return (
    <Box sx={{ minWidth: 0 }}>
      <ListFilterBar
        id='user-list-filter'
        tools={<UserListCount isError={isError} isLoading={isLoading} isFiltered={isFiltered} total={data?.total} />}
        onReset={search || role ? handleResetFilters : undefined}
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
      <ResetPasswordDialog
        open={Boolean(passwordTarget)}
        userId={passwordTarget?.id ?? ''}
        username={passwordTarget?.username}
        onClose={() => setPasswordTarget(null)}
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
