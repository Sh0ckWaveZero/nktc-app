'use client';

import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';

import { AppFilterTextField } from '@/@core/components/form';
import type { DepartmentItem, LevelItem, ProgramItem } from '@/hooks/queries/useDepartments';

import StatusFilterField from '../components/StatusFilterField';
import type { ClassroomFilterValues } from './classroom-filter.utils';

interface ClassroomFiltersProps {
  filters: ClassroomFilterValues;
  departments: DepartmentItem[];
  programs: ProgramItem[];
  levels: LevelItem[];
  onChange: (changes: Partial<ClassroomFilterValues>) => void;
}

const ClassroomFilters = ({ filters, departments, programs, levels, onChange }: ClassroomFiltersProps) => {
  const availablePrograms = programs.filter(
    (program) =>
      filters.departmentId === 'all' || !program.departmentId || program.departmentId === filters.departmentId,
  );

  return (
    <>
      <Grid size={{ xs: 12, md: 4, lg: 2.8 }}>
        <AppFilterTextField
          id='classroom-search'
          fullWidth
          label='ค้นหาห้องเรียน'
          placeholder='พิมพ์ชื่อห้องเรียนหรือรหัส'
          value={filters.searchText}
          onChange={(event) => onChange({ searchText: event.target.value })}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 1.7 }}>
        <AppFilterTextField
          id='classroom-department-filter'
          select
          fullWidth
          label='แผนก'
          placeholder='แผนก'
          value={filters.departmentId}
          onChange={(event) => onChange({ departmentId: event.target.value, programId: 'all' })}
        >
          <MenuItem value='all'>ทุกแผนก</MenuItem>
          {departments.map((department) => (
            <MenuItem key={department.id} value={department.id}>
              {department.name}
            </MenuItem>
          ))}
        </AppFilterTextField>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 1.7 }}>
        <AppFilterTextField
          id='classroom-program-filter'
          select
          fullWidth
          label='สาขา'
          placeholder='สาขา'
          value={filters.programId}
          onChange={(event) => onChange({ programId: event.target.value })}
        >
          <MenuItem value='all'>ทุกสาขา</MenuItem>
          {availablePrograms.map((program) => (
            <MenuItem key={program.id} value={program.id}>
              {program.name}
            </MenuItem>
          ))}
        </AppFilterTextField>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 1.7 }}>
        <AppFilterTextField
          id='classroom-level-filter'
          select
          fullWidth
          label='ระดับชั้น'
          placeholder='ระดับชั้น'
          value={filters.levelId}
          onChange={(event) => onChange({ levelId: event.target.value })}
        >
          <MenuItem value='all'>ทุกระดับ</MenuItem>
          {levels.map((level) => (
            <MenuItem key={level.id} value={level.id}>
              {level.levelName}
            </MenuItem>
          ))}
        </AppFilterTextField>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 1.7 }}>
        <StatusFilterField
          id='classroom-status-filter'
          value={filters.status}
          onChange={(status) => onChange({ status })}
        />
      </Grid>
    </>
  );
};

export default ClassroomFilters;
