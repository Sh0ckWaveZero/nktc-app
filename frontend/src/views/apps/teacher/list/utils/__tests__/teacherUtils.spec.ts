import { describe, it, expect } from 'vitest';
import type { Classroom } from '@/types/apps/teacherTypes';
import { getClassroomDefaultValues, getClassroomTooltipRows, type Teacher } from '../teacherUtils';

const buildTeacher = (overrides: Partial<Teacher>): Teacher => ({
  id: '1',
  status: 'active',
  user: { id: 'user-1', username: 'teacher.one', role: 'Teacher' },
  ...overrides,
});

describe('getClassroomTooltipRows', () => {
  it('should use the name as the key when names are unique', () => {
    expect(getClassroomTooltipRows(['ม.1/1', 'ม.2/3'])).toEqual([
      { key: 'ม.1/1', name: 'ม.1/1' },
      { key: 'ม.2/3', name: 'ม.2/3' },
    ]);
  });

  it('should give duplicate names different keys and keep every row', () => {
    expect(getClassroomTooltipRows(['ม.1/1', 'ม.2/3', 'ม.1/1', 'ม.1/1'])).toEqual([
      { key: 'ม.1/1', name: 'ม.1/1' },
      { key: 'ม.2/3', name: 'ม.2/3' },
      { key: 'ม.1/1#1', name: 'ม.1/1' },
      { key: 'ม.1/1#2', name: 'ม.1/1' },
    ]);
  });

  it('should return an empty list when there is no classroom', () => {
    expect(getClassroomTooltipRows([])).toEqual([]);
  });
});

describe('getClassroomDefaultValues', () => {
  const classrooms: Classroom[] = [
    { id: 'c1', name: 'ม.1/1' },
    { classroomId: 'c2', name: 'ม.2/1' },
    { id: 'c3', name: 'ม.3/1' },
  ];

  it('should return only the classrooms assigned to the teacher', () => {
    const teacher = buildTeacher({ teacherOnClassroom: ['c3', 'c1'] });

    expect(getClassroomDefaultValues(teacher, classrooms)).toEqual([classrooms[0], classrooms[2]]);
  });

  it('should read the classroom id from classroomId when id is missing', () => {
    const teacher = buildTeacher({ teacherOnClassroom: ['c2'] });

    expect(getClassroomDefaultValues(teacher, classrooms)).toEqual([classrooms[1]]);
  });

  it('should return an empty list when the teacher has no classroom or is not selected', () => {
    expect(getClassroomDefaultValues(buildTeacher({ teacherOnClassroom: [] }), classrooms)).toEqual([]);
    expect(getClassroomDefaultValues(null, classrooms)).toEqual([]);
  });

  it('should not match a classroom without an id', () => {
    const teacher = buildTeacher({ teacherOnClassroom: [''] });

    expect(getClassroomDefaultValues(teacher, [{ id: '', name: 'ไม่มี id' }])).toEqual([]);
  });
});
