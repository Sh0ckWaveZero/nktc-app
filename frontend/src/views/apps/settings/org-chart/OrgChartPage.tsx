'use client';

import { useContext, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { ShieldCheck } from 'lucide-react';

import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import type { PermissionRole } from '@/configs/permissions';
import { useDepartmentOrgChart } from '@/hooks/queries/useDepartments';
import { useRolePermissions } from '@/hooks/queries/usePermissions';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import RoleHierarchyTree from '../permissions/role-hierarchy-tree';
import CollegeHierarchyView from './college-hierarchy-view';

type OrgChartView = 'college' | 'roles';

const VIEW_OPTIONS: { value: OrgChartView; label: string; id: string }[] = [
  { value: 'college', label: 'ผังบริหารและแผนกวิชา', id: 'org-chart-view-college' },
  { value: 'roles', label: 'ผังสิทธิ์ตามบทบาท', id: 'org-chart-view-roles' },
];

const buildOrgChartFacts = ({
  canManageRoles,
  counts,
  executiveCount,
  deptCount,
}: {
  canManageRoles: boolean;
  counts?: Partial<Record<PermissionRole, number>>;
  executiveCount?: number;
  deptCount?: number;
}): string[] => {
  const totalUsers =
    canManageRoles && counts
      ? Object.values(counts).reduce((sum, count) => sum + (count ?? 0), 0)
      : undefined;

  const facts: string[] = [];
  if (totalUsers !== undefined) {
    facts.push(`ทั้งหมด ${totalUsers.toLocaleString('th-TH')} บัญชี`);
  } else if (executiveCount !== undefined) {
    facts.push(`ฝ่ายบริหาร ${executiveCount} คน`);
  } else {
    facts.push('โครงสร้างวิทยาลัย');
  }
  if (deptCount !== undefined) {
    facts.push(`${deptCount} แผนกวิชา`);
  }
  return facts;
};

const OrgChartActions = ({
  activeView,
  onChangeView,
}: {
  activeView: OrgChartView;
  onChangeView: (view: OrgChartView) => void;
}) => (
  <Stack direction='row' spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
    <SegmentedControl
      aria-label='สลับมุมมองผังโครงสร้าง'
      value={activeView}
      onChange={onChangeView}
      options={VIEW_OPTIONS}
    />
    <Button
      id='org-chart-permissions-link'
      component={Link}
      href='/apps/settings/permissions'
      variant='outlined'
      color='secondary'
      startIcon={<ShieldCheck size={16} />}
    >
      จัดการสิทธิ์
    </Button>
  </Stack>
);

const OrgChartPage = () => {
  const router = useRouter();
  const ability = useContext(AbilityContext);
  const canManageRoles = ability.can('manage', 'settings-permissions-page');
  const [view, setView] = useState<OrgChartView>('college');
  const activeView: OrgChartView = canManageRoles ? view : 'college';

  const permsQuery = useRolePermissions({ enabled: canManageRoles });
  const orgQuery = useDepartmentOrgChart();

  const facts = buildOrgChartFacts({
    canManageRoles,
    counts: permsQuery.data?.counts,
    executiveCount: orgQuery.data?.executives.length,
    deptCount: orgQuery.data?.departments.length,
  });

  const isCollegeView = activeView === 'college';
  const hasError = isCollegeView
    ? orgQuery.isError && !orgQuery.data
    : permsQuery.isError && !permsQuery.data;
  const isRetrying = isCollegeView ? orgQuery.isFetching : permsQuery.isFetching;

  const handleRetry = () => {
    void (isCollegeView ? orgQuery.refetch() : permsQuery.refetch());
  };

  const handleSelectRole = (role: PermissionRole) => {
    router.push(`/apps/settings/permissions?role=${encodeURIComponent(role)}`);
  };

  return (
    <Stack spacing={4}>
      <PageSummaryBar
        screenReaderTitle={canManageRoles ? 'ผังโครงสร้างและสิทธิ์' : 'ผังโครงสร้างวิทยาลัย'}
        facts={facts}
        actions={canManageRoles ? <OrgChartActions activeView={activeView} onChangeView={setView} /> : undefined}
      />

      {hasError ? (
        <Alert
          severity='error'
          action={
            <Button
              id='org-chart-retry-button'
              color='inherit'
              size='small'
              loading={isRetrying}
              onClick={handleRetry}
            >
              ลองใหม่
            </Button>
          }
        >
          โหลดผังโครงสร้างไม่สำเร็จ
        </Alert>
      ) : isCollegeView ? (
        <CollegeHierarchyView orgChart={orgQuery.data} isLoading={orgQuery.isLoading} />
      ) : (
        <RoleHierarchyTree
          roles={permsQuery.data?.roles}
          counts={permsQuery.data?.counts}
          orgChart={orgQuery.data}
          isLoading={!permsQuery.data}
          onSelect={handleSelectRole}
        />
      )}
    </Stack>
  );
};

export default OrgChartPage;
