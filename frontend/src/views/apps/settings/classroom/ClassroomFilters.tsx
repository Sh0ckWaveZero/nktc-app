'use client';

import { departmentOption } from '@/components/department-options';
import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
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
  const getAvailablePrograms = (departmentIds: string[]) =>
    programs.filter((program) => !program.departmentId || matchesFacet(departmentIds, program.departmentId));

  const changeDepartments = (departmentIds: string[]) => {
    const availableIds = new Set(getAvailablePrograms(departmentIds).map(({ id }) => id));
    // สาขาที่ไม่อยู่ในแผนกที่เหลือต้องหลุดจากตัวกรองด้วย ไม่งั้นตารางจะว่างโดยไม่รู้สาเหตุ
    onChange({ departmentIds, programIds: filters.programIds.filter((id) => availableIds.has(id)) });
  };

  return (
    <>
      <ListSearchField
        id='classroom-search'
        label='ค้นหาห้องเรียน'
        placeholder='พิมพ์ชื่อห้องเรียนหรือรหัส'
        value={filters.searchText}
        onChange={(searchText) => onChange({ searchText })}
      />
      <FacetFilter
        id='classroom-department-filter'
        label='แผนก'
        options={departments.map(departmentOption)}
        value={filters.departmentIds}
        onChange={changeDepartments}
      />
      <FacetFilter
        id='classroom-program-filter'
        label='สาขา'
        options={getAvailablePrograms(filters.departmentIds).map(({ id, name }) => ({ value: id, label: name }))}
        value={filters.programIds}
        onChange={(programIds) => onChange({ programIds })}
      />
      <FacetFilter
        id='classroom-level-filter'
        label='ระดับชั้น'
        options={levels.map(({ id, levelName }) => ({ value: id, label: levelName }))}
        value={filters.levelIds}
        onChange={(levelIds) => onChange({ levelIds })}
      />
      <StatusFilterField
        id='classroom-status-filter'
        value={filters.status}
        onChange={(status) => onChange({ status })}
      />
    </>
  );
};

export default ClassroomFilters;
