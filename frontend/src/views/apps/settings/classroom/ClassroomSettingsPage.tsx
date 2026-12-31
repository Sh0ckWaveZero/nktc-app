'use client';

import { useMay } from '@/hooks/useMay';
import { useMemo, useState } from 'react';

import ClassroomDeleteDialog from '@/components/dialogs/ClassroomDeleteDialog';
import { authConfig } from '@/configs/auth';
import { readListParam, readUrlSearchParams, useSyncUrlParams } from '@/hooks/use-url-filter-sync';
import {
  useClassrooms,
  useCreateClassroom,
  useDeleteClassroom,
  useImportClassrooms,
  useUpdateClassroom,
  type ClassroomItem,
  type ClassroomPayload,
} from '@/hooks/queries/useClassrooms';
import { useDepartments, useLevels, usePrograms } from '@/hooks/queries/useDepartments';
import { RiArrowUpLine } from '@/@core/components/icon/lucide';
import { RowActionMenuItem } from '@/@core/components/data-grid/row-actions';

import SettingsExcelTools from '../components/SettingsExcelTools';
import SettingsListCard from '../components/SettingsListCard';

import { useSettingsEditor } from '../hooks/useSettingsEditor';
import { useSettingsExcel } from '../hooks/useSettingsExcel';
import { getStatusLabel } from '../settings.utils';
import { CLASSROOM_ENTITY, getClassroomColumns } from './classroom-columns';
import ClassroomFormDialog from './ClassroomFormDialog';
import ClassroomFilters from './ClassroomFilters';
import ClassroomPromotionDialog from './ClassroomPromotionDialog';
import { DEFAULT_CLASSROOM_FILTERS, filterClassrooms } from './classroom-filter.utils';
import { useClassroomPromotion } from './hooks/useClassroomPromotion';

const toExportRow = (classroom: ClassroomItem) => ({
  รหัสห้องเรียน: classroom.classroomId,
  ชื่อห้องเรียน: classroom.name,
  รหัสสาขา: classroom.program?.programId ?? '',
  รหัสแผนก: classroom.department?.departmentId ?? '',
  รหัสระดับ: classroom.level?.levelId ?? '',
  คำอธิบาย: classroom.description ?? '',
  สถานะ: getStatusLabel(classroom.status),
});

const ClassroomSettingsPage = () => {
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_CLASSROOM_FILTERS,
    searchText: readUrlSearchParams().get('q') ?? '',
    status: readListParam('status').filter((value): value is (typeof DEFAULT_CLASSROOM_FILTERS.status)[number] => value === 'active' || value === 'inactive'),
    departmentIds: readListParam('department'),
    programIds: readListParam('program'),
    levelIds: readListParam('level'),
  }));

  useSyncUrlParams({
    q: filters.searchText.trim() || null,
    status: filters.status.length > 0 ? filters.status.join(',') : null,
    department: filters.departmentIds.length > 0 ? filters.departmentIds.join(',') : null,
    program: filters.programIds.length > 0 ? filters.programIds.join(',') : null,
    level: filters.levelIds.length > 0 ? filters.levelIds.join(',') : null,
  });

  const { data: classrooms = [], isLoading } = useClassrooms();
  const { data: departments = [] } = useDepartments();
  const { data: programs = [] } = usePrograms();
  const { data: levels = [] } = useLevels();

  const editor = useSettingsEditor<ClassroomItem, ClassroomPayload>({
    entity: CLASSROOM_ENTITY,
    createMutation: useCreateClassroom(),
    updateMutation: useUpdateClassroom(),
    deleteMutation: useDeleteClassroom(),
  });
  const excel = useSettingsExcel({
    entity: CLASSROOM_ENTITY,
    endpoint: authConfig.classroomEndpoint,
    importMutation: useImportClassrooms(),
  });
  const mayPromote = useMay('classrooms.update');
  const promotion = useClassroomPromotion();

  const isFiltered = Object.values(filters).some((value) => value.length > 0);
  const filteredClassrooms = useMemo(() => filterClassrooms(classrooms, filters), [classrooms, filters]);

  return (
    <>
      <SettingsListCard
        entity={CLASSROOM_ENTITY}
        onResetFilters={isFiltered ? () => setFilters(DEFAULT_CLASSROOM_FILTERS) : undefined}
        filters={
          <ClassroomFilters
            filters={filters}
            departments={departments}
            programs={programs}
            levels={levels}
            onChange={(changes) => setFilters((current) => ({ ...current, ...changes }))}
          />
        }
        tools={
          <SettingsExcelTools
            entity={CLASSROOM_ENTITY}
            excel={excel}
            hasRows={filteredClassrooms.length > 0}
            onExport={() => excel.exportRows(filteredClassrooms.map(toExportRow))}
            prepend={
              mayPromote && (
                <RowActionMenuItem
                  id='promote-students-button'
                  enabled={!excel.isBusy && !promotion.isPromoting}
                  disabledReason='กำลังเลื่อนชั้น...'
                  icon={<RiArrowUpLine fontSize='small' sx={{ mr: 2 }} />}
                  label='เลื่อนชั้นนักเรียน'
                  onSelect={promotion.handleOpen}
                />
              )
            }
          />
        }
        rows={filteredClassrooms}
        totalCount={classrooms.length}
        columns={getClassroomColumns({ onEdit: editor.handleOpenEdit, onDelete: editor.setDeletingItem })}
        loading={isLoading}
        onAdd={editor.handleOpenCreate}
      />
      <ClassroomFormDialog
        open={editor.openForm}
        mode={editor.formMode}
        initialData={editor.editingItem}
        departments={departments}
        programs={programs}
        levels={levels}
        isSubmitting={editor.isSubmitting}
        onClose={editor.handleCloseForm}
        onSubmit={editor.handleSubmitForm}
      />
      <ClassroomDeleteDialog
        open={Boolean(editor.deletingItem)}
        classroom={editor.deletingItem}
        isDeleting={editor.isDeleting}
        onClose={() => editor.setDeletingItem(null)}
        onConfirm={editor.handleDelete}
      />
      <ClassroomPromotionDialog
        open={promotion.open}
        classrooms={classrooms}
        promoteSource={promotion.source}
        promoteTarget={promotion.target}
        promotePreview={promotion.preview}
        isLoadingPreview={promotion.isLoadingPreview}
        isPromoting={promotion.isPromoting}
        onSourceChange={promotion.handleSourceChange}
        onTargetChange={promotion.setTarget}
        onConfirm={promotion.handleConfirm}
        onCancel={promotion.handleClose}
      />
    </>
  );
};

export default ClassroomSettingsPage;
