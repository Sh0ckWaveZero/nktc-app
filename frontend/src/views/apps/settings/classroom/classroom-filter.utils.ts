import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import type { ClassroomItem } from '@/hooks/queries/useClassrooms';

import { matchesSearchText, matchesStatusFilter, type StatusFilter } from '../settings.utils';

export interface ClassroomFilterValues {
  searchText: string;
  status: StatusFilter;
  departmentIds: string[];
  programIds: string[];
  levelIds: string[];
}

export const DEFAULT_CLASSROOM_FILTERS: ClassroomFilterValues = {
  searchText: '',
  status: [],
  departmentIds: [],
  programIds: [],
  levelIds: [],
};

/** A classroom belongs to a program or level directly or through its level-classroom links. */
const matchesLinkedId = (classroom: ClassroomItem, key: 'programId' | 'levelId', selected: string[]) =>
  matchesFacet(selected, classroom[key]) ||
  classroom.levelClassrooms?.some((levelClassroom) => matchesFacet(selected, levelClassroom[key])) === true;

export const filterClassrooms = (classrooms: readonly ClassroomItem[], filters: ClassroomFilterValues) => {
  const normalizedSearch = filters.searchText.trim().toLowerCase();

  return classrooms.filter(
    (classroom) =>
      matchesSearchText(normalizedSearch, [
        classroom.name,
        classroom.classroomId,
        classroom.description,
        classroom.department?.name,
        classroom.program?.name,
        classroom.level?.levelName,
      ]) &&
      matchesStatusFilter(classroom.status, filters.status) &&
      matchesFacet(filters.departmentIds, classroom.departmentId) &&
      matchesLinkedId(classroom, 'programId', filters.programIds) &&
      matchesLinkedId(classroom, 'levelId', filters.levelIds),
  );
};
