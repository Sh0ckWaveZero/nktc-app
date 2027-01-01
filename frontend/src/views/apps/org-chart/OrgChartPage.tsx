'use client';

import { useContext, useState } from 'react';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Building2, UserCog } from 'lucide-react';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import { useDepartmentOrgChart } from '@/hooks/queries/useDepartments';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import CollegeHierarchyView from './college-hierarchy-view';
import ExecutivePositionsDialog from './executive-positions-dialog';

const buildFacts = (executiveCount?: number, deptCount?: number): string[] => {
  const facts: string[] = [];
  if (executiveCount !== undefined) {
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
  canManageExecutives,
  canManageDepartments,
  onOpenExecutives,
}: {
  canManageExecutives: boolean;
  canManageDepartments: boolean;
  onOpenExecutives: () => void;
}) => {
  if (!canManageExecutives && !canManageDepartments) return null;
  return (
    <Stack direction='row' spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      {canManageExecutives && (
        <Button
          id='org-chart-executives-button'
          variant='outlined'
          color='secondary'
          startIcon={<UserCog size={16} />}
          onClick={onOpenExecutives}
        >
          กำหนดฝ่ายบริหาร
        </Button>
      )}
      {canManageDepartments && (
        <Button
          id='org-chart-departments-link'
          component={Link}
          href='/apps/settings/department'
          variant='outlined'
          color='secondary'
          startIcon={<Building2 size={16} />}
        >
          จัดการแผนกวิชา
        </Button>
      )}
    </Stack>
  );
};

const OrgChartPage = () => {
  const ability = useContext(AbilityContext);
  const canManageExecutives = ability.can('manage', 'settings-permissions-page');
  const canManageDepartments = ability.can('manage', 'settings-department-list-pages');
  const [executivesOpen, setExecutivesOpen] = useState(false);

  const { data, isLoading, isError, isFetching, refetch } = useDepartmentOrgChart();
  const facts = buildFacts(data?.executives.length, data?.departments.length);

  return (
    <Stack spacing={4}>
      <PageSummaryBar
        screenReaderTitle='ผังโครงสร้างวิทยาลัย'
        facts={facts}
        actions={
          <OrgChartActions
            canManageExecutives={canManageExecutives}
            canManageDepartments={canManageDepartments}
            onOpenExecutives={() => setExecutivesOpen(true)}
          />
        }
      />

      {isError && !data ? (
        <Alert
          severity='error'
          action={
            <Button
              id='org-chart-retry-button'
              color='inherit'
              size='small'
              loading={isFetching}
              onClick={() => void refetch()}
            >
              ลองใหม่
            </Button>
          }
        >
          โหลดผังโครงสร้างวิทยาลัยไม่สำเร็จ
        </Alert>
      ) : (
        <CollegeHierarchyView orgChart={data} isLoading={isLoading} />
      )}

      {canManageExecutives && (
        <ExecutivePositionsDialog
          open={executivesOpen}
          executives={data?.executives ?? []}
          onClose={() => setExecutivesOpen(false)}
        />
      )}
    </Stack>
  );
};

export default OrgChartPage;
