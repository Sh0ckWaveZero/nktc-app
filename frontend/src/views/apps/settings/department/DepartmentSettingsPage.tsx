'use client';

import { useMemo, useState } from 'react';

import ListSearchField from '@/@core/components/list-page/ListSearchField';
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
  const [statusFilter, setStatusFilter] = useState<StatusFilter>([]);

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
