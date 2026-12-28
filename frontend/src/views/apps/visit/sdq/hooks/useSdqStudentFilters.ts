import { useMemo, useState } from 'react';
import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { sortStudentsByStudentId } from '@/utils/student-sort';

export const useSdqStudentFilters = (students: TeacherVisitStudentRow[]) => {
  const [selectedClassroomIds, setSelectedClassroomIds] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState('');

  const classroomOptions = useMemo(() => {
    const classroomMap = new Map<string, { id: string; name: string }>();

    students.forEach((student) => {
      if (student.classroomId && !classroomMap.has(student.classroomId)) {
        classroomMap.set(student.classroomId, {
          id: student.classroomId,
          name: student.classroomName,
        });
      }
    });

    return Array.from(classroomMap.values()).sort((left, right) => left.name.localeCompare(right.name, 'th'));
  }, [students]);

  const filteredRows = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();
    const sorted = sortStudentsByStudentId(students);

    return sorted.filter((row) => {
      const matchesClassroom = matchesFacet(selectedClassroomIds, row.classroomId ?? '');
      const matchesSearch =
        !normalizedSearch ||
        [row.studentId, row.fullName, row.classroomName].some((value) =>
          value?.toLowerCase().includes(normalizedSearch),
        );

      return matchesClassroom && matchesSearch;
    });
  }, [students, searchValue, selectedClassroomIds]);

  return {
    classroomOptions,
    filteredRows,
    selectedClassroomIds,
    setSelectedClassroomIds,
    searchValue,
    setSearchValue,
  };
};
