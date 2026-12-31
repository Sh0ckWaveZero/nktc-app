'use client';

import { departmentOption } from '@/components/department-options';
import { useMemo, useState } from 'react';

import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import ProgramDeleteDialog from '@/components/dialogs/ProgramDeleteDialog';
import { authConfig } from '@/configs/auth';
import { readListParam, readUrlSearchParams, useSyncUrlParams } from '@/hooks/use-url-filter-sync';
import {
  useCreateProgram,
  useDeleteProgram,
  useDepartments,
  useImportPrograms,
  useLevels,
  usePrograms,
  useUpdateProgram,
  type ProgramItem,
  type ProgramPayload,
} from '@/hooks/queries/useDepartments';

import SettingsExcelTools from '../components/SettingsExcelTools';
import SettingsListCard from '../components/SettingsListCard';
import StatusFilterField from '../components/StatusFilterField';
import { useSettingsEditor } from '../hooks/useSettingsEditor';
import { useSettingsExcel } from '../hooks/useSettingsExcel';
import { getStatusLabel, matchesSearchText, matchesStatusFilter, type StatusFilter } from '../settings.utils';
import { PROGRAM_ENTITY, getProgramColumns } from './program-columns';
import ProgramFormDialog from './ProgramFormDialog';

const toExportRow = (program: ProgramItem) => ({
  รหัสสาขา: program.programId,
  ชื่อสาขา: program.name,
  รหัสแผนก: program.department?.departmentId ?? '',
  รหัสระดับ: program.level?.levelId ?? '',
  คำอธิบาย: program.description ?? '',
  สถานะ: getStatusLabel(program.status),
});

const ProgramSettingsPage = () => {
  const [searchText, setSearchText] = useState(() => readUrlSearchParams().get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    () => readListParam('status').filter((value): value is StatusFilter[number] => value === 'active' || value === 'inactive'),
  );
  const [departmentFilter, setDepartmentFilter] = useState<string[]>(() => readListParam('department'));

  useSyncUrlParams({
    q: searchText.trim() || null,
    status: statusFilter.length > 0 ? statusFilter.join(',') : null,
    department: departmentFilter.length > 0 ? departmentFilter.join(',') : null,
  });

  const { data: programs = [], isLoading } = usePrograms();
  const { data: departments = [] } = useDepartments();
  const { data: levels = [] } = useLevels();

  const editor = useSettingsEditor<ProgramItem, ProgramPayload>({
    entity: PROGRAM_ENTITY,
    createMutation: useCreateProgram(),
    updateMutation: useUpdateProgram(),
    deleteMutation: useDeleteProgram(),
  });
  const excel = useSettingsExcel({
    entity: PROGRAM_ENTITY,
    endpoint: authConfig.programEndpoint,
    importMutation: useImportPrograms(),
  });

  const filteredPrograms = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return programs.filter(
      (program) =>
        matchesSearchText(normalizedSearch, [program.name, program.programId, program.description]) &&
        matchesStatusFilter(program.status, statusFilter) &&
        matchesFacet(departmentFilter, program.departmentId),
    );
  }, [departmentFilter, programs, searchText, statusFilter]);

  const isFiltered = Boolean(searchText) || statusFilter.length > 0 || departmentFilter.length > 0;
  const resetFilters = () => {
    setSearchText('');
    setStatusFilter([]);
    setDepartmentFilter([]);
  };

  return (
    <>
      <SettingsListCard
        entity={PROGRAM_ENTITY}
        onResetFilters={isFiltered ? resetFilters : undefined}
        filters={
          <>
            <ListSearchField
              id='program-search'
              label='ค้นหาสาขา'
              placeholder='พิมพ์ชื่อสาขาหรือรหัส'
              value={searchText}
              onChange={setSearchText}
            />
            <FacetFilter
              id='program-department-filter'
              label='แผนก'
              options={departments.map(departmentOption)}
              value={departmentFilter}
              onChange={setDepartmentFilter}
            />
            <StatusFilterField id='program-status-filter' value={statusFilter} onChange={setStatusFilter} />
          </>
        }
        tools={
          <SettingsExcelTools
            entity={PROGRAM_ENTITY}
            excel={excel}
            hasRows={filteredPrograms.length > 0}
            onExport={() => excel.exportRows(filteredPrograms.map(toExportRow))}
          />
        }
        rows={filteredPrograms}
        totalCount={programs.length}
        columns={getProgramColumns({ onEdit: editor.handleOpenEdit, onDelete: editor.setDeletingItem })}
        loading={isLoading}
        onAdd={editor.handleOpenCreate}
      />
      <ProgramFormDialog
        open={editor.openForm}
        mode={editor.formMode}
        initialData={editor.editingItem}
        departments={departments}
        levels={levels}
        isSubmitting={editor.isSubmitting}
        onClose={editor.handleCloseForm}
        onSubmit={editor.handleSubmitForm}
      />
      <ProgramDeleteDialog
        open={Boolean(editor.deletingItem)}
        program={editor.deletingItem}
        isDeleting={editor.isDeleting}
        onClose={() => editor.setDeletingItem(null)}
        onConfirm={editor.handleDelete}
      />
    </>
  );
};

export default ProgramSettingsPage;
