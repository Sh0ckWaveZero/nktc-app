import { useMemo, useState } from 'react';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { sortStudentsByStudentId } from '@/utils/student-sort';

export const useSdqStudentFilters = (students: TeacherVisitStudentRow[]) => {
  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(null);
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
      const matchesClassroom = selectedClassroomId ? row.classroomId === selectedClassroomId : true;
      const matchesSearch =
        !normalizedSearch ||
        [row.studentId, row.fullName, row.classroomName].some((value) =>
          value?.toLowerCase().includes(normalizedSearch),
        );

      return matchesClassroom && matchesSearch;
    });
  }, [students, searchValue, selectedClassroomId]);

  return {
    classroomOptions,
    filteredRows,
    selectedClassroomId,
    setSelectedClassroomId,
    searchValue,
    setSearchValue,
  };
};
