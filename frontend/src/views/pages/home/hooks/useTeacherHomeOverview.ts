import { useMemo } from 'react';

import { useCheckInReportsByClassrooms } from '@/hooks/queries/useCheckIn';
import { useTeacherStudents } from '@/hooks/queries/useTeachers';
import { useTeacherVisitStudents } from '@/hooks/queries/useVisits';
import { useAuth } from '@/hooks/useAuth';
import { useMay } from '@/hooks/useMay';
import { useRole } from '@/hooks/useRole';
import { getAdvisorClassroomIds } from '@/utils/advisor-classrooms';
import { toApiDate } from '@/utils/datetime';

import {
  getStudentsToFollowUp,
  getTopGoodnessStudents,
  getVisitProgress,
  type AdvisorClassroom,
} from '../teacher-home.utils';

/** Loads students, home visits and today's check-in for the signed-in advisor's classrooms. */
export const useTeacherHomeOverview = () => {
  const auth = useAuth();
  const { isTeacher } = useRole();
  const mayReadVisits = useMay('visits.read');
  const mayReadAttendance = useMay('attendance.read');

  const teacherId = (auth?.user?.teacher?.id ?? '') as string;
  const {
    data: teacherStudents,
    isLoading: isLoadingStudents,
    isError: isStudentsError,
  } = useTeacherStudents(teacherId);

  const classrooms = useMemo<AdvisorClassroom[]>(() => teacherStudents?.classrooms ?? [], [teacherStudents]);
  const students = useMemo(() => classrooms.flatMap((classroom) => classroom.students ?? []), [classrooms]);
  const classroomNames = classrooms
    .map((classroom) => classroom.name)
    .filter(Boolean)
    .join(', ');

  const advisorClassroomIds = useMemo(
    () =>
      Array.from(
        new Set([...getAdvisorClassroomIds(auth.user), ...classrooms.map((classroom) => classroom.id).filter(Boolean)]),
      ).sort((left, right) => left.localeCompare(right)),
    [auth.user, classrooms],
  );

  const {
    data: visitStudents = [],
    isLoading: isLoadingVisits,
    isError: isVisitsError,
  } = useTeacherVisitStudents(undefined, {
    enabled: Boolean(mayReadVisits && auth.isInitialized && !auth.loading && isTeacher),
    advisorClassroomIds,
  });

  const today = useMemo(() => toApiDate(new Date()), []);
  const {
    data: checkIn,
    isLoading: isLoadingCheckIn,
    isError: isCheckInError,
  } = useCheckInReportsByClassrooms({
    teacherId,
    classroomIds: advisorClassroomIds,
    date: today,
    enabled: mayReadAttendance,
  });

  const visitProgress = useMemo(() => getVisitProgress(visitStudents), [visitStudents]);
  const studentsToFollowUp = useMemo(() => getStudentsToFollowUp(students), [students]);
  const topGoodnessStudents = useMemo(() => getTopGoodnessStudents(students), [students]);

  return {
    classroomNames,
    studentCount: students.length,
    hasAdvisorClassroom: advisorClassroomIds.length > 0,
    today,
    checkIn,
    visitProgress,
    studentsToFollowUp,
    topGoodnessStudents,
    isLoading: isLoadingStudents || isLoadingVisits || isLoadingCheckIn,
    isStudentsError,
    isVisitsError,
    isCheckInError,
  };
};

export type TeacherHomeOverview = ReturnType<typeof useTeacherHomeOverview>;
