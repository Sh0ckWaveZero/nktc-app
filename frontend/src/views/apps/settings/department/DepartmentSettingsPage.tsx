'use client';

import { useMemo, useState } from 'react';

import Grid from '@mui/material/Grid';

import { AppFilterTextField } from '@/@core/components/form';
import DepartmentDeleteDialog from '@/components/dialogs/DepartmentDeleteDialog';
import { authConfig } from '@/configs/auth';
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
import DepartmentFormDialog from './DepartmentFormDialog';

const toExportRow = (department: DepartmentItem) => ({
  รหัสแผนก: department.departmentId ?? '',
  ชื่อแผนก: department.name,
  คำอธิบาย: department.description ?? '',
  สถานะ: getStatusLabel(department.status),
});

const DepartmentSettingsPage = () => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const { data: departments = [], isLoading } = useDepartments();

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

  return (
    <>
      <SettingsListCard
        entity={DEPARTMENT_ENTITY}
        filters={
          <>
            <Grid size={{ xs: 12, md: 8, lg: 6 }}>
              <AppFilterTextField
                id='department-search'
                fullWidth
                label='ค้นหาแผนก'
                placeholder='พิมพ์ชื่อแผนกหรือรหัส'
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4, lg: 3.6 }}>
              <StatusFilterField id='department-status-filter' value={statusFilter} onChange={setStatusFilter} />
            </Grid>
          </>
        }
        tools={
          <SettingsExcelTools
            entity={DEPARTMENT_ENTITY}
            excel={excel}
            hasRows={filteredDepartments.length > 0}
            onExport={() => excel.exportRows(filteredDepartments.map(toExportRow))}
          />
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
    </>
  );
};

export default DepartmentSettingsPage;
