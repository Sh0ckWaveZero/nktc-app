'use client';

import { useMemo, useState } from 'react';

import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';

import { AppFilterTextField } from '@/@core/components/form';
import ProgramDeleteDialog from '@/components/dialogs/ProgramDeleteDialog';
import { authConfig } from '@/configs/auth';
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
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');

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
        (departmentFilter === 'all' || program.departmentId === departmentFilter),
    );
  }, [departmentFilter, programs, searchText, statusFilter]);

  return (
    <>
      <SettingsListCard
        entity={PROGRAM_ENTITY}
        filters={
          <>
            <Grid size={{ xs: 12, md: 5, lg: 3.6 }}>
              <AppFilterTextField
                id='program-search'
                fullWidth
                label='ค้นหาสาขา'
                placeholder='พิมพ์ชื่อสาขาหรือรหัส'
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3.5, lg: 3 }}>
              <AppFilterTextField
                id='program-department-filter'
                select
                fullWidth
                label='แผนก'
                placeholder='แผนก'
                value={departmentFilter}
                onChange={(event) => setDepartmentFilter(event.target.value)}
              >
                <MenuItem value='all'>ทุกแผนก</MenuItem>
                {departments.map((department) => (
                  <MenuItem key={department.id} value={department.id}>
                    {department.name}
                  </MenuItem>
                ))}
              </AppFilterTextField>
            </Grid>
            <Grid size={{ xs: 12, md: 3.5, lg: 3 }}>
              <StatusFilterField id='program-status-filter' value={statusFilter} onChange={setStatusFilter} />
            </Grid>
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
