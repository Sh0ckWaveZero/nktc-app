'use client';

import { useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useQuery } from '@tanstack/react-query';
import { Network } from 'lucide-react';
import httpClient from '@/@core/utils/http';

import ListSearchField from '@/@core/components/list-page/ListSearchField';
import DepartmentDeleteDialog from '@/components/dialogs/DepartmentDeleteDialog';
import { authConfig } from '@/configs/auth';
import { readListParam, readUrlSearchParams, useSyncUrlParams } from '@/hooks/use-url-filter-sync';
import {
  useCreateDepartment,
  useDeleteDepartment,
  useDepartments,
  useImportDepartments,
  useUpdateDepartment,
  type DepartmentItem,
  type DepartmentPayload,
} from '@/hooks/queries/useDepartments';

import SettingsExcelTools from '../components/SettingsExcelTools';
import SettingsListCard from '../components/SettingsListCard';
import StatusFilterField from '../components/StatusFilterField';
import { useSettingsEditor } from '../hooks/useSettingsEditor';
import { useSettingsExcel } from '../hooks/useSettingsExcel';
import { getStatusLabel, matchesSearchText, matchesStatusFilter, type StatusFilter } from '../settings.utils';
import { DEPARTMENT_ENTITY, getDepartmentColumns } from './department-columns';
import DepartmentFormDialog, { type DepartmentHeadOption } from './DepartmentFormDialog';
import CollegeOrgChartDialog from './org-chart-dialog';

interface TeacherOptionRow {
  id: string;
  user?: {
    username?: string;
    account?: { firstName?: string | null; lastName?: string | null } | null;
  } | null;
}

const toExportRow = (department: DepartmentItem) => ({
  รหัสแผนก: department.departmentId ?? '',
  ชื่อแผนก: department.name,
  คำอธิบาย: department.description ?? '',
  สถานะ: getStatusLabel(department.status),
});

const DepartmentSettingsPage = () => {
  const [searchText, setSearchText] = useState(() => readUrlSearchParams().get('q') ?? '');
  const [orgChartOpen, setOrgChartOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    () => readListParam('status').filter((value): value is StatusFilter[number] => value === 'active' || value === 'inactive'),
  );

  useSyncUrlParams({
    q: searchText.trim() || null,
    status: statusFilter.length > 0 ? statusFilter.join(',') : null,
  });

  const { data: departments = [], isLoading } = useDepartments();
  const { data: teacherOptions = [] } = useQuery<DepartmentHeadOption[]>({
    queryKey: ['teachers', 'head-options'] as const,
    queryFn: async ({ signal }) => {
      const { data } = await httpClient.get<TeacherOptionRow[] | { data?: TeacherOptionRow[] }>(
        `${authConfig.teacherEndpoint}`,
        { params: { skip: 0, take: 200 }, signal },
      );
      const rows = Array.isArray(data) ? data : data.data ?? [];
      return rows.map((teacher) => ({
        id: teacher.id,
        label:
          [teacher.user?.account?.firstName, teacher.user?.account?.lastName].filter(Boolean).join(' ') ||
          teacher.user?.username ||
          teacher.id,
      }));
    },
    staleTime: 60 * 1000,
  });

  const editor = useSettingsEditor<DepartmentItem, DepartmentPayload>({
    entity: DEPARTMENT_ENTITY,
    createMutation: useCreateDepartment(),
    updateMutation: useUpdateDepartment(),
    deleteMutation: useDeleteDepartment(),
  });
  const excel = useSettingsExcel({
    entity: DEPARTMENT_ENTITY,
    endpoint: authConfig.departmentEndpoint,
    importMutation: useImportDepartments(),
  });

  const filteredDepartments = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return departments.filter(
      (department) =>
        matchesSearchText(normalizedSearch, [department.name, department.departmentId, department.description]) &&
        matchesStatusFilter(department.status, statusFilter),
    );
  }, [departments, searchText, statusFilter]);

  const isFiltered = Boolean(searchText) || statusFilter.length > 0;
  const resetFilters = () => {
    setSearchText('');
    setStatusFilter([]);
  };

  return (
    <>
      <SettingsListCard
        entity={DEPARTMENT_ENTITY}
        onResetFilters={isFiltered ? resetFilters : undefined}
        filters={
          <>
            <ListSearchField
              id='department-search'
              label='ค้นหาแผนก'
              placeholder='พิมพ์ชื่อแผนกหรือรหัส'
              value={searchText}
              onChange={setSearchText}
            />
            <StatusFilterField id='department-status-filter' value={statusFilter} onChange={setStatusFilter} />
          </>
        }
        tools={
          <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Button
              id='department-org-chart-button'
              size='small'
              variant='outlined'
              color='secondary'
              startIcon={<Network size={16} />}
              onClick={() => setOrgChartOpen(true)}
            >
              ผังโครงสร้าง
            </Button>
            <SettingsExcelTools
              entity={DEPARTMENT_ENTITY}
              excel={excel}
              hasRows={filteredDepartments.length > 0}
              onExport={() => excel.exportRows(filteredDepartments.map(toExportRow))}
            />
          </Stack>
        }
        rows={filteredDepartments}
        totalCount={departments.length}
        columns={getDepartmentColumns({ onEdit: editor.handleOpenEdit, onDelete: editor.setDeletingItem })}
        loading={isLoading}
        onAdd={editor.handleOpenCreate}
      />
      <DepartmentFormDialog
        open={editor.openForm}
        mode={editor.formMode}
        initialData={editor.editingItem}
        teacherOptions={teacherOptions}
        isSubmitting={editor.isSubmitting}
        onClose={editor.handleCloseForm}
        onSubmit={editor.handleSubmitForm}
      />
      <DepartmentDeleteDialog
        open={Boolean(editor.deletingItem)}
        department={editor.deletingItem}
        isDeleting={editor.isDeleting}
        onClose={() => editor.setDeletingItem(null)}
        onConfirm={editor.handleDelete}
      />
      <CollegeOrgChartDialog open={orgChartOpen} onClose={() => setOrgChartOpen(false)} />
    </>
  );
};

export default DepartmentSettingsPage;
