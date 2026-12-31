import { memo, useCallback, useMemo, useState, type FormEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import DialogActions from '@mui/material/DialogActions';
import Drawer from '@mui/material/Drawer';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { ContentSaveOutline } from '@/@core/components/icon/lucide';
import FacetFilter, { type FacetOption } from '@/@core/components/list-page/FacetFilter';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import DepartmentIcon from '@/components/department-icon';
import { useClassrooms } from '@/hooks/queries/useClassrooms';
import type { Classroom } from '@/types/apps/teacherTypes';
import ClassroomDepartmentGroup, { type ClassroomGroup } from './components/ClassroomDepartmentGroup';

interface SidebarAddClassroomProps {
  open: boolean;
  toggle: () => void;
  onSubmitted: (event: FormEvent<HTMLFormElement>, value: Classroom[]) => void;
  defaultValues: Classroom[];
  isSubmitting?: boolean;
  teacherName?: string;
}

const addClassroomSchema = z.object({
  classrooms: z.array(z.custom<Classroom>()).min(1, 'เลือกอย่างน้อย 1 ห้อง'),
});

type AddClassroomFormValues = z.infer<typeof addClassroomSchema>;

const EMPTY_CLASSROOMS: Classroom[] = [];
const UNASSIGNED_DEPARTMENT = 'ไม่ระบุแผนก';

const getClassroomId = (classroom: Classroom): string => classroom.id || classroom.classroomId || classroom.name || '';

const getClassroomLabel = (classroom: Classroom): string => classroom.name?.trim() || 'ไม่มีชื่อ';

const getDepartmentName = (classroom: Classroom): string =>
  classroom.department?.name?.trim() || UNASSIGNED_DEPARTMENT;

const getDepartmentIcon = (classroom: Classroom): string | null | undefined =>
  (classroom.department as { icon?: string | null } | undefined)?.icon;

const getLevelLabel = (classroom: Classroom): string => classroom.level?.levelName?.trim() || '';

const normalizeClassroomsData = (classroomsData: unknown): Classroom[] => {
  if (!classroomsData) return [];
  if (Array.isArray(classroomsData)) return classroomsData as Classroom[];
  if (
    typeof classroomsData === 'object' &&
    'data' in classroomsData &&
    Array.isArray((classroomsData as { data?: unknown }).data)
  ) {
    return (classroomsData as { data: Classroom[] }).data;
  }
  return [];
};

const getDepartmentOptions = (classrooms: Classroom[]): FacetOption[] => {
  const map = new Map<string, string | null | undefined>();
  for (const classroom of classrooms) {
    const name = getDepartmentName(classroom);
    if (!map.has(name)) {
      map.set(name, getDepartmentIcon(classroom));
    }
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b, 'th'))
    .map(([name, icon]) => ({
      value: name,
      label: name,
      icon: <DepartmentIcon size={20} name={name} icon={icon} />,
    }));
};

const getLevelOptions = (classrooms: Classroom[]): FacetOption[] => {
  const levels = new Set<string>();
  for (const classroom of classrooms) {
    const level = getLevelLabel(classroom);
    if (level) levels.add(level);
  }
  return Array.from(levels)
    .sort((a, b) => a.localeCompare(b, 'th'))
    .map((level) => ({ value: level, label: level }));
};

interface FilterOptions {
  query: string;
  departments: string[];
  levels: string[];
  selectedOnly: boolean;
  selectedIds: Set<string>;
}

const groupClassrooms = (classrooms: Classroom[], filters: FilterOptions): ClassroomGroup[] => {
  const normalizedQuery = filters.query.trim().toLowerCase();
  const departmentSet = new Set(filters.departments);
  const levelSet = new Set(filters.levels);
  const filtered = classrooms.filter((classroom) => {
    if (filters.selectedOnly && !filters.selectedIds.has(getClassroomId(classroom))) return false;
    if (departmentSet.size > 0 && !departmentSet.has(getDepartmentName(classroom))) return false;
    if (levelSet.size > 0 && !levelSet.has(getLevelLabel(classroom))) return false;
    if (!normalizedQuery) return true;
    const name = (classroom.name ?? '').toLowerCase();
    const dept = (classroom.department?.name ?? '').toLowerCase();
    const program = (classroom.program?.name ?? '').toLowerCase();
    return name.includes(normalizedQuery) || dept.includes(normalizedQuery) || program.includes(normalizedQuery);
  });

  const grouped = new Map<string, ClassroomGroup>();
  for (const classroom of filtered) {
    const department = getDepartmentName(classroom);
    const existing = grouped.get(department);
    if (existing) {
      existing.items.push(classroom);
    } else {
      grouped.set(department, { department, departmentIcon: getDepartmentIcon(classroom), items: [classroom] });
    }
  }

  return Array.from(grouped.values())
    .sort((a, b) => a.department.localeCompare(b.department, 'th'))
    .map((group) => ({
      ...group,
      items: group.items.toSorted((a, b) => getClassroomLabel(a).localeCompare(getClassroomLabel(b), 'th')),
    }));
};

const hasActiveClassroomFilter = (
  searchQuery: string,
  departments: string[],
  levels: string[],
  selectedOnly: boolean,
) => Boolean(searchQuery.trim()) || departments.length > 0 || levels.length > 0 || selectedOnly;

const toggleSetMember = (set: Set<string>, value: string): Set<string> => {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
};

const buildNextClassrooms = (current: Classroom[], classroom: Classroom): Classroom[] => {
  const targetId = getClassroomId(classroom);
  const exists = current.some((item) => getClassroomId(item) === targetId);
  return exists ? current.filter((item) => getClassroomId(item) !== targetId) : [...current, classroom];
};

const LoadingFallback = memo(() => (
  <Box
    id='classroom-loading-fallback'
    role='status'
    aria-busy='true'
    aria-label='กำลังโหลดข้อมูล'
    sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
  >
    <Box sx={{ px: { xs: 4, sm: 5 }, py: 3, borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
      <Skeleton variant='rounded' height={40} />
      <Stack direction='row' spacing={2} sx={{ mt: 2 }}>
        <Skeleton variant='rounded' height={36} width={96} />
        <Skeleton variant='rounded' height={36} width={112} />
      </Stack>
    </Box>
    <Stack spacing={2} sx={{ px: { xs: 4, sm: 5 }, py: 3, flex: 1 }}>
      <Skeleton variant='text' width='35%' height={20} />
      {Array.from({ length: 6 }).map((_, index) => (
        <Stack key={index} direction='row' spacing={2} sx={{ alignItems: 'center', py: 0.5 }}>
          <Skeleton variant='rounded' width={20} height={20} />
          <Skeleton variant='text' width={`${55 + (index % 3) * 12}%`} height={22} />
        </Stack>
      ))}
    </Stack>
    <Box
      sx={{
        px: { xs: 4, sm: 5 },
        py: 3,
        borderTop: 1,
        borderColor: 'divider',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 2,
      }}
    >
      <Skeleton variant='rounded' width={80} height={38} />
      <Skeleton variant='rounded' width={116} height={38} />
    </Box>
  </Box>
));

LoadingFallback.displayName = 'LoadingFallback';

interface SelectedSummaryProps {
  values: Classroom[];
  selectedOnly: boolean;
  onToggleSelectedOnly: () => void;
  onRemove: (classroomId: string) => void;
  onClearAll: () => void;
}

const SelectedSummary = ({
  values,
  selectedOnly,
  onToggleSelectedOnly,
  onRemove,
  onClearAll,
}: SelectedSummaryProps) => (
  <Box
    id='selected-classrooms-summary'
    sx={{
      px: { xs: 4, sm: 5 },
      py: 2.5,
      borderTop: 1,
      borderColor: 'divider',
      bgcolor: 'customColors.tableHeaderBg',
      flexShrink: 0,
    }}
  >
    <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
        {values.length > 0 ? `เลือกแล้ว ${values.length} ห้อง` : 'ยังไม่ได้เลือกห้องที่ปรึกษา'}
      </Typography>
      <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
        {values.length > 0 && (
          <Button
            id='filter-selected-only-button'
            type='button'
            size='small'
            variant={selectedOnly ? 'contained' : 'outlined'}
            color={selectedOnly ? 'primary' : 'inherit'}
            disableElevation
            aria-pressed={selectedOnly}
            onClick={onToggleSelectedOnly}
            sx={{
              minHeight: 24,
              px: 1.25,
              py: 0.25,
              fontSize: '0.75rem',
              borderColor: selectedOnly ? undefined : 'divider',
            }}
          >
            เฉพาะที่เลือก
          </Button>
        )}
        {values.length > 1 && (
          <Button
            id='clear-classrooms-button'
            type='button'
            size='small'
            variant='text'
            color='inherit'
            onClick={onClearAll}
            sx={{ minHeight: 24, px: 1, fontSize: '0.75rem', color: 'text.secondary' }}
          >
            ล้างทั้งหมด
          </Button>
        )}
      </Stack>
    </Stack>
    {values.length > 0 && (
      <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 1, mt: 1.5, maxHeight: 88, overflowY: 'auto' }}>
        {values.map((classroom) => {
          const classroomId = getClassroomId(classroom);
          return (
            <Chip
              key={classroomId}
              size='small'
              label={getClassroomLabel(classroom)}
              onDelete={() => onRemove(classroomId)}
              sx={{
                borderRadius: SHAPE_TOKENS.control,
                bgcolor: 'background.paper',
                border: 1,
                borderColor: 'divider',
                fontWeight: 500,
              }}
            />
          );
        })}
      </Stack>
    )}
  </Box>
);

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  departments: string[];
  onDepartmentsChange: (value: string[]) => void;
  levels: string[];
  onLevelsChange: (value: string[]) => void;
  departmentOptions: FacetOption[];
  levelOptions: FacetOption[];
  totalMatched: number;
  allCollapsed: boolean;
  hasMultipleGroups: boolean;
  hasActiveFilter: boolean;
  onToggleCollapseAll: () => void;
  onResetFilters: () => void;
}

const ClassroomFilterBar = ({
  searchQuery,
  onSearchChange,
  departments,
  onDepartmentsChange,
  levels,
  onLevelsChange,
  departmentOptions,
  levelOptions,
  totalMatched,
  allCollapsed,
  hasMultipleGroups,
  hasActiveFilter,
  onToggleCollapseAll,
  onResetFilters,
}: FilterBarProps) => (
  <Box
    sx={{
      px: { xs: 4, sm: 5 },
      py: 2.5,
      borderTop: 1,
      borderBottom: 1,
      borderColor: 'divider',
      flexShrink: 0,
      '& .MuiFormControl-root': { width: '100%' },
    }}
  >
    <ListSearchField
      id='classroom-search-input'
      label='ค้นหาห้องที่ปรึกษา'
      placeholder='ค้นหาชื่อห้อง แผนก หรือสาขา'
      value={searchQuery}
      onChange={onSearchChange}
    />

    {(departmentOptions.length > 1 || levelOptions.length > 0) && (
      <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 1.5, mt: 2 }}>
        {departmentOptions.length > 1 && (
          <FacetFilter
            id='classroom-department-filter'
            label='แผนก'
            options={departmentOptions}
            value={departments}
            onChange={onDepartmentsChange}
          />
        )}
        {levelOptions.length > 0 && (
          <FacetFilter
            id='classroom-level-filter'
            label='ระดับชั้น'
            options={levelOptions}
            value={levels}
            onChange={onLevelsChange}
          />
        )}
      </Stack>
    )}

    <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 2, gap: 1 }}>
      <Typography variant='caption' color='text.secondary' sx={{ fontVariantNumeric: 'tabular-nums' }}>
        พบ {totalMatched} ห้อง
      </Typography>
      <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
        {hasActiveFilter && (
          <Button
            id='reset-classroom-filters-button'
            type='button'
            size='small'
            variant='text'
            color='inherit'
            onClick={onResetFilters}
            sx={{ minHeight: 26, px: 1, fontSize: '0.75rem', color: 'text.secondary' }}
          >
            ล้างตัวกรอง
          </Button>
        )}
        {hasMultipleGroups && (
          <Button
            id='toggle-all-classroom-groups-button'
            type='button'
            size='small'
            variant='text'
            color='inherit'
            startIcon={allCollapsed ? <ChevronsUpDown size={14} /> : <ChevronsDownUp size={14} />}
            onClick={onToggleCollapseAll}
            sx={{ minHeight: 26, px: 1, fontSize: '0.75rem', color: 'text.secondary' }}
          >
            {allCollapsed ? 'ขยายทั้งหมด' : 'ย่อทั้งหมด'}
          </Button>
        )}
      </Stack>
    </Stack>
  </Box>
);

interface AddClassroomFormProps {
  onSubmitted: (event: FormEvent<HTMLFormElement>, value: Classroom[]) => void;
  onCancel: () => void;
  defaultValues: Classroom[];
  isSubmitting: boolean;
}

const AddClassroomForm = memo(({ onSubmitted, onCancel, defaultValues, isSubmitting }: AddClassroomFormProps) => {
  const { data: classroomsData, isLoading } = useClassrooms();
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilters, setDepartmentFilters] = useState<string[]>([]);
  const [levelFilters, setLevelFilters] = useState<string[]>([]);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [collapsedDepts, setCollapsedDepts] = useState<Set<string>>(() => new Set());

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AddClassroomFormValues>({
    resolver: zodResolver(addClassroomSchema),
    mode: 'onChange',
    defaultValues: { classrooms: defaultValues || [] },
  });
  const values = useWatch({ control, name: 'classrooms' }) ?? EMPTY_CLASSROOMS;

  const classrooms = useMemo(() => normalizeClassroomsData(classroomsData), [classroomsData]);
  const selectedIds = useMemo(() => new Set(values.map(getClassroomId)), [values]);
  const departmentOptions = useMemo(() => getDepartmentOptions(classrooms), [classrooms]);
  const levelOptions = useMemo(() => getLevelOptions(classrooms), [classrooms]);

  const groups = useMemo(
    () =>
      groupClassrooms(classrooms, {
        query: searchQuery,
        departments: departmentFilters,
        levels: levelFilters,
        selectedOnly,
        selectedIds,
      }),
    [classrooms, searchQuery, departmentFilters, levelFilters, selectedOnly, selectedIds],
  );

  const totalMatched = useMemo(() => groups.reduce((sum, group) => sum + group.items.length, 0), [groups]);
  const hasSearchOrFilter = hasActiveClassroomFilter(searchQuery, departmentFilters, levelFilters, selectedOnly);
  const allCollapsed = groups.length > 0 && groups.every((group) => collapsedDepts.has(group.department));

  const applySelection = useCallback(
    (nextValues: Classroom[]) => {
      setValue('classrooms', nextValues, { shouldValidate: true, shouldDirty: true });
      if (nextValues.length === 0) setSelectedOnly(false);
    },
    [setValue],
  );

  const handleToggleGroup = useCallback((department: string) => {
    setCollapsedDepts((prev) => toggleSetMember(prev, department));
  }, []);

  const handleToggleCollapseAll = useCallback(() => {
    setCollapsedDepts((prev) =>
      groups.every((group) => prev.has(group.department))
        ? new Set()
        : new Set(groups.map((group) => group.department)),
    );
  }, [groups]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setDepartmentFilters([]);
    setLevelFilters([]);
    setSelectedOnly(false);
    setCollapsedDepts(new Set());
  }, []);

  const handleToggleClassroom = useCallback(
    (classroom: Classroom) => applySelection(buildNextClassrooms(values, classroom)),
    [applySelection, values],
  );

  const handleRemoveClassroom = useCallback(
    (targetId: string) => applySelection(values.filter((item) => getClassroomId(item) !== targetId)),
    [applySelection, values],
  );

  const handleClearAll = useCallback(() => applySelection([]), [applySelection]);

  const onFormSubmit = useCallback(
    (data: AddClassroomFormValues, event?: React.BaseSyntheticEvent) => {
      onSubmitted((event as FormEvent<HTMLFormElement>) ?? ({} as FormEvent<HTMLFormElement>), data.classrooms);
    },
    [onSubmitted],
  );

  if (isLoading) return <LoadingFallback />;

  return (
    <Box
      component='form'
      id='add-classroom-form'
      noValidate
      onSubmit={handleSubmit(onFormSubmit)}
      sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
    >
      <SelectedSummary
        values={values}
        selectedOnly={selectedOnly}
        onToggleSelectedOnly={() => setSelectedOnly((prev) => !prev)}
        onRemove={handleRemoveClassroom}
        onClearAll={handleClearAll}
      />

      <ClassroomFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        departments={departmentFilters}
        onDepartmentsChange={setDepartmentFilters}
        levels={levelFilters}
        onLevelsChange={setLevelFilters}
        departmentOptions={departmentOptions}
        levelOptions={levelOptions}
        totalMatched={totalMatched}
        allCollapsed={allCollapsed}
        hasMultipleGroups={groups.length > 1 && !hasSearchOrFilter}
        hasActiveFilter={hasSearchOrFilter}
        onToggleCollapseAll={handleToggleCollapseAll}
        onResetFilters={handleResetFilters}
      />

      <Box role='group' aria-label='รายการห้องที่ปรึกษา' sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {groups.length === 0 ? (
          <Stack sx={{ py: 10, px: 4, alignItems: 'center', textAlign: 'center', gap: 1 }}>
            <Typography variant='body2' sx={{ fontWeight: 500 }}>
              {hasSearchOrFilter ? 'ไม่พบห้องที่ค้นหา' : 'ไม่มีข้อมูลห้องเรียน'}
            </Typography>
            {hasSearchOrFilter && (
              <Button size='small' variant='text' onClick={handleResetFilters}>
                ล้างตัวกรอง
              </Button>
            )}
          </Stack>
        ) : (
          groups.map((group) => (
            <ClassroomDepartmentGroup
              key={group.department}
              group={group}
              isExpanded={hasSearchOrFilter || !collapsedDepts.has(group.department)}
              selectedIds={selectedIds}
              getClassroomId={getClassroomId}
              getClassroomLabel={getClassroomLabel}
              onToggleGroup={handleToggleGroup}
              onToggleClassroom={handleToggleClassroom}
            />
          ))
        )}
      </Box>

      <DialogActions
        sx={{
          borderTop: 1,
          borderColor: 'divider',
          px: { xs: 4, sm: 5 },
          py: 3,
          justifyContent: 'space-between',
          gap: 2,
          flexShrink: 0,
        }}
      >
        <Typography variant='caption' color={errors.classrooms ? 'error.text' : 'text.secondary'}>
          {values.length === 0 ? (errors.classrooms?.message ?? 'เลือกอย่างน้อย 1 ห้อง') : ''}
        </Typography>
        <Stack direction='row' spacing={2}>
          <Button id='cancel-classroom-button' variant='outlined' color='inherit' onClick={onCancel}>
            ยกเลิก
          </Button>
          <Button
            id='submit-classroom-button'
            type='submit'
            variant='contained'
            disableElevation
            startIcon={<ContentSaveOutline />}
            loading={isSubmitting}
            loadingPosition='start'
            disabled={values.length === 0 || isSubmitting}
          >
            บันทึกข้อมูล
          </Button>
        </Stack>
      </DialogActions>
    </Box>
  );
});

AddClassroomForm.displayName = 'AddClassroomForm';

/** แผงด้านข้างสำหรับเลือกห้องที่ปรึกษาของครู */
const SidebarAddClassroom = memo(
  ({ open, toggle, onSubmitted, defaultValues, isSubmitting = false, teacherName }: SidebarAddClassroomProps) => {
    const handleClose = useCallback(() => {
      toggle();
    }, [toggle]);

    if (!open) return null;

    const resetKey = defaultValues.map(getClassroomId).join('|');

    return (
      <Drawer
        id='add-classroom-drawer'
        open={open}
        anchor='right'
        variant='temporary'
        onClose={ignoreBackdropClose(handleClose)}
        ModalProps={{ keepMounted: true }}
        slotProps={{ paper: { 'aria-labelledby': 'add-classroom-drawer-title' } }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: '100vw', sm: 440 }, maxWidth: '100vw' } }}
      >
        <AppDialogTitle
          id='add-classroom-drawer-title'
          title='เพิ่มห้องที่ปรึกษา'
          description={teacherName || undefined}
          onClose={handleClose}
          closeId='add-classroom-drawer-close'
        />
        <AddClassroomForm
          key={resetKey}
          onSubmitted={onSubmitted}
          defaultValues={defaultValues}
          isSubmitting={isSubmitting}
          onCancel={handleClose}
        />
      </Drawer>
    );
  },
);

SidebarAddClassroom.displayName = 'SidebarAddClassroom';

export default SidebarAddClassroom;
