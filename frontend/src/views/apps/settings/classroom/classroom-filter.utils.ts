import type { ClassroomItem } from '@/hooks/queries/useClassrooms';

import { matchesSearchText, matchesStatusFilter, type StatusFilter } from '../settings.utils';

export interface ClassroomFilterValues {
  searchText: string;
  status: StatusFilter;
  departmentId: string;
  programId: string;
  levelId: string;
}

export const DEFAULT_CLASSROOM_FILTERS: ClassroomFilterValues = {
  searchText: '',
  status: 'all',
  departmentId: 'all',
  programId: 'all',
  levelId: 'all',
};

/** A classroom belongs to a program or level directly or through its level-classroom links. */
const matchesLinkedId = (classroom: ClassroomItem, key: 'programId' | 'levelId', filter: string) =>
  filter === 'all' ||
  classroom[key] === filter ||
  classroom.levelClassrooms?.some((levelClassroom) => levelClassroom[key] === filter) === true;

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
      (filters.departmentId === 'all' || classroom.departmentId === filters.departmentId) &&
      matchesLinkedId(classroom, 'programId', filters.programId) &&
      matchesLinkedId(classroom, 'levelId', filters.levelId),
  );
};
