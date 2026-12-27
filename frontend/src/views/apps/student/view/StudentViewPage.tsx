'use client';

import Link from 'next/link';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';

import Icon from '@/@core/components/icon';
import { useStudent, useStudentTrophyOverview, useStudentClassroomTeachers } from '@/hooks/queries/useStudents';
import useImageQuery from '@/hooks/useImageQuery';
import StudentRecordTabs from './components/StudentRecordTabs';
import UserViewLeft from './UserViewLeft';

interface StudentViewPageProps {
  id: string;
}

const StudentViewPage = ({ id }: StudentViewPageProps) => {
  const { data: student } = useStudent(id);
  const { data: trophyOverview } = useStudentTrophyOverview(id);
  const { data: teacherClassroom = [] } = useStudentClassroomTeachers(student?.classroom?.classroomId ?? '');

  const avatarUrl = student?.user?.account?.avatar ?? '';
  const { image, isLoading: imageLoading } = useImageQuery(avatarUrl);

  const fullName = student
    ? `${student.user.account.title}${student.user.account.firstName} ${student.user.account.lastName}`
    : '';

  const classroomName = student?.classroom
    ? `${student.classroom.level?.levelName ?? ''} ${student.classroom.name ?? ''}`.trim()
    : '-';

  return (
    <Grid container spacing={6}>
      {/* Back button */}
      <Grid size={12}>
        <Button
          component={Link}
          href='/apps/student/list'
          variant='text'
          startIcon={<Icon icon='mdi:arrow-left' fontSize={18} />}
          sx={{ color: 'text.secondary', fontWeight: 500 }}
        >
          ย้อนกลับ
        </Button>
      </Grid>

      {/* Sidebar */}
      <Grid size={{ xs: 12, md: 4 }}>
        <UserViewLeft
          user={student?.user}
          trophyOverview={trophyOverview}
          teacherClassroom={teacherClassroom}
          isLoading={imageLoading}
          image={image}
          fullName={fullName}
          classroomName={classroomName}
        />
      </Grid>

      {/* Main content */}
      <Grid size={{ xs: 12, md: 8 }}>
        <StudentRecordTabs studentId={id} student={student} trophyOverview={trophyOverview} />
      </Grid>
    </Grid>
  );
};

export default StudentViewPage;
