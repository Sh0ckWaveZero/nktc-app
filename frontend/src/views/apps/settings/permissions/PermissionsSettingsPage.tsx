'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Network } from 'lucide-react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { toast } from 'react-toastify';
import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import {
  ACTION_COLUMNS,
  ACTION_LABELS,
  PERMISSIONS,
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
  ROLES,
  ROLE_LABELS,
  getPermission,
  isAvailable,
  type Permission,
  type PermissionRole,
} from '@/configs/permissions';
import { useRolePermissions, useUpdateRolePermissions, type RolePermissions } from '@/hooks/queries/usePermissions';
import RoleHierarchyTree from './role-hierarchy-tree';
import RoleTabs from './role-tabs';

type PermissionsView = 'matrix' | 'tree';

const VIEW_OPTIONS: { value: PermissionsView; label: string; id: string }[] = [
  { value: 'matrix', label: 'ตารางสิทธิ์', id: 'permissions-view-matrix' },
  { value: 'tree', label: 'ผังสิทธิ์ตามบทบาท', id: 'permissions-view-tree' },
];

const ROLE_NOTES: Record<PermissionRole, string> = {
  Admin: 'ผู้ดูแลระบบเข้าหน้านี้ได้เสมอ จึงเปิดสิทธิ์ที่ปิดไปกลับมาได้ทุกเมื่อ',
  Executive:
    'ผู้บริหาร (ผอ. และรองผู้อำนวยการ) ใช้ดูภาพรวม สถิติ รายงานทั้งวิทยาลัย และประวัติทั้งระบบแบบอ่านอย่างเดียว โดยไม่รวมสิทธิ์แก้ไข ลบ ตั้งค่าระบบ หรือจัดการผู้ใช้งาน',
  Teacher:
    'ครูแก้ไขและลบได้เฉพาะรายการที่ตัวเองบันทึก และแก้การเช็คชื่อของห้องที่ปรึกษาได้ เปิด "ของทุกคน" เพื่อให้จัดการได้ทุกรายการและดูรายงานทั้งวิทยาลัย',
  Student: 'การเช็คชื่อ ความดี และพฤติกรรม นักเรียนเห็นเฉพาะของตัวเองจนกว่าจะเปิด "ของทุกคน" ส่วนสิทธิ์อื่นเป็นข้อมูลของทั้งวิทยาลัย',
  Parent: 'ระบบยังไม่ได้เชื่อมผู้ปกครองกับนักเรียน สิทธิ์ที่เปิดที่นี่จึงเป็นข้อมูลของทั้งวิทยาลัย',
};

const isSame = (left: RolePermissions, right: RolePermissions) =>
  ROLES.every((role) => PERMISSIONS.every((permission) => left[role][permission] === right[role][permission]));

const resolveRoleParam = (requested?: string | null): PermissionRole =>
  requested && (ROLES as readonly string[]).includes(requested) ? (requested as PermissionRole) : 'Teacher';

const PermissionsActions = ({
  view,
  onChangeView,
  isDirty,
  isPending,
  onCancel,
  onSave,
}: {
  view: PermissionsView;
  onChangeView: (next: PermissionsView) => void;
  isDirty: boolean;
  isPending: boolean;
  onCancel: () => void;
  onSave: () => void;
}) => (
  <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
    <SegmentedControl
      aria-label='สลับมุมมองสิทธิ์การใช้งาน'
      value={view}
      onChange={onChangeView}
      options={VIEW_OPTIONS}
    />
    <Button
      id='permissions-org-chart-link'
      component={Link}
      href='/apps/org-chart'
      variant='outlined'
      color='secondary'
      startIcon={<Network size={16} />}
    >
      ผังโครงสร้าง
    </Button>
    <Button
      id='permissions-cancel-button'
      variant='outlined'
      disabled={!isDirty || isPending}
      onClick={onCancel}
    >
      ยกเลิก
    </Button>
    <Button
      id='permissions-save-button'
      variant='contained'
      disabled={!isDirty}
      loading={isPending}
      onClick={onSave}
    >
      บันทึก
    </Button>
  </Stack>
);

const PermissionsMatrixPanel = ({
  role,
  current,
  defaults,
  isLoaded,
  isDefault,
  isPending,
  onToggle,
  onReset,
}: {
  role: PermissionRole;
  current?: RolePermissions;
  defaults?: RolePermissions;
  isLoaded: boolean;
  isDefault: boolean;
  isPending: boolean;
  onToggle: (permission: Permission, checked: boolean) => void;
  onReset: () => void;
}) => {
  const renderCell = (permission: Permission | undefined) => {
    if (!permission || !isAvailable(role, permission)) {
      return (
        <Box component='span' role='img' aria-label='ไม่มีสิทธิ์นี้' sx={{ color: 'text.secondary' }}>
          –
        </Box>
      );
    }
    if (!current) return <Skeleton variant='rounded' width={32} height={20} sx={{ mx: 'auto' }} />;

    return (
      <Switch
        id={`permission-${role.toLowerCase()}-${permission.replace('.', '-')}`}
        size='small'
        checked={current[role][permission]}
        disabled={isPending}
        onChange={(event) => onToggle(permission, event.target.checked)}
        slotProps={{ input: { role: 'switch', 'aria-label': PERMISSION_LABELS[permission] } }}
      />
    );
  };

  return (
    <Stack
      id='permissions-role-panel'
      role='tabpanel'
      aria-labelledby={`permissions-tab-${role}`}
      aria-busy={!isLoaded}
      sx={{ gap: 4, minWidth: 0 }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 3 }}
      >
        <Box>
          <Typography component='h2' variant='h6'>
            {ROLE_LABELS[role]}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ maxWidth: '75ch' }}>
            {ROLE_NOTES[role]}
          </Typography>
        </Box>
        <Button
          id='permissions-reset-button'
          variant='text'
          sx={{ flexShrink: 0 }}
          disabled={!defaults || isDefault || isPending}
          onClick={onReset}
        >
          คืนค่าเริ่มต้นของ{ROLE_LABELS[role]}
        </Button>
      </Stack>
      <TableContainer component={Card}>
        <Table
          aria-label={`สิทธิ์ของ${ROLE_LABELS[role]}`}
          sx={{ minWidth: 480, '& .MuiTableCell-root': { px: { xs: 1, sm: 4 } } }}
        >
          <TableHead>
            <TableRow>
              <TableCell>ข้อมูล</TableCell>
              {ACTION_COLUMNS.map((action) => (
                <TableCell key={action} align='center' sx={{ width: { xs: 60, sm: 110 }, whiteSpace: 'nowrap' }}>
                  {ACTION_LABELS[action]}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          {PERMISSION_GROUPS.map(({ title: groupTitle, resources }) => (
            <TableBody key={groupTitle}>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell
                  component='th'
                  scope='rowgroup'
                  colSpan={ACTION_COLUMNS.length + 1}
                  size='small'
                  sx={{ py: 2 }}
                >
                  <Typography component='span' variant='subtitle2'>
                    {groupTitle}
                  </Typography>
                </TableCell>
              </TableRow>
              {resources.map(({ id, title, note }) => (
                <TableRow key={id}>
                  <TableCell component='th' scope='row' size='small' sx={{ py: 2.5 }}>
                    <Typography component='span' sx={{ display: 'block' }}>
                      {title}
                    </Typography>
                    {note && (
                      <Typography component='span' variant='body2' color='text.secondary'>
                        {note}
                      </Typography>
                    )}
                  </TableCell>
                  {ACTION_COLUMNS.map((action) => (
                    <TableCell key={action} align='center' size='small'>
                      {renderCell(getPermission(id, action))}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          ))}
        </Table>
      </TableContainer>
    </Stack>
  );
};

const PermissionsSettingsPage = () => {
  const searchParams = useSearchParams();
  const { data, isError, isFetching, refetch } = useRolePermissions();
  const { mutate, isPending } = useUpdateRolePermissions();
  const [view, setView] = useState<PermissionsView>('matrix');
  const [role, setRole] = useState<PermissionRole>(() => resolveRoleParam(searchParams?.get('role')));
  const [draft, setDraft] = useState<RolePermissions>();

  const current = draft ?? data?.roles;
  const isDirty = Boolean(data && draft && !isSame(draft, data.roles));
  const isDefault = Boolean(
    data && current && PERMISSIONS.every((permission) => current[role][permission] === data.defaults[role][permission]),
  );

  const handleSave = () => {
    if (!draft) return;
    mutate(draft, {
      onSuccess: () => {
        setDraft(undefined);
        toast.success('บันทึกสิทธิ์การใช้งานแล้ว');
      },
      onError: () => toast.error('บันทึกสิทธิ์ไม่สำเร็จ กรุณาลองใหม่'),
    });
  };

  const handleSelectTreeRole = (selectedRole: PermissionRole) => {
    setRole(selectedRole);
    setView('matrix');
  };

  return (
    <Stack spacing={4}>
      <PageSummaryBar
        screenReaderTitle='สิทธิ์การใช้งาน'
        facts={['กำหนดสิ่งที่แต่ละบทบาททำได้']}
        actions={
          <PermissionsActions
            view={view}
            onChangeView={setView}
            isDirty={isDirty}
            isPending={isPending}
            onCancel={() => setDraft(undefined)}
            onSave={handleSave}
          />
        }
      />

      {isError && !data ? (
        <Alert
          severity='error'
          action={
            <Button
              id='permissions-retry-button'
              color='inherit'
              size='small'
              loading={isFetching}
              onClick={() => void refetch()}
            >
              ลองใหม่
            </Button>
          }
        >
          โหลดสิทธิ์ไม่สำเร็จ
        </Alert>
      ) : view === 'tree' ? (
        <RoleHierarchyTree
          activeRole={role}
          roles={current}
          counts={data?.counts}
          isLoading={!data}
          onSelect={handleSelectTreeRole}
        />
      ) : (
        <Box
          sx={{
            display: 'grid',
            alignItems: 'start',
            gap: { xs: 4, md: 6 },
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '220px minmax(0, 1fr)' },
          }}
        >
          <RoleTabs role={role} onChange={setRole} />
          <PermissionsMatrixPanel
            role={role}
            current={current}
            defaults={data?.defaults}
            isLoaded={Boolean(data)}
            isDefault={isDefault}
            isPending={isPending}
            onToggle={(permission, checked) =>
              current && setDraft({ ...current, [role]: { ...current[role], [permission]: checked } })
            }
            onReset={() => data && current && setDraft({ ...current, [role]: data.defaults[role] })}
          />
        </Box>
      )}
    </Stack>
  );
};

export default PermissionsSettingsPage;
