import { useQueryClient } from '@tanstack/react-query';
import TabAccount from './TabAccount';
import { useAuth } from '@/hooks/useAuth';
import { queryKeys } from '@/libs/react-query/queryKeys';
const TabTeacherAccount = () => {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const teacherId = auth?.user?.teacher?.id;

  const refreshTeacherData = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.classrooms.all }),
      teacherId
        ? queryClient.invalidateQueries({ queryKey: [teacherId, 'teacher-classrooms-students'] })
        : Promise.resolve(),
    ]);

  return <TabAccount isTeacher onSaved={refreshTeacherData} />;
};
export default TabTeacherAccount;
