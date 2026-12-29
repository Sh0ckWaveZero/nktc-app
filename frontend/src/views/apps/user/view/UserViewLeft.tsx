import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Grid from '@mui/material/Grid';
import CustomAvatar from '@/@core/components/mui/avatar';
import { getInitials } from '@/@core/utils/get-initials';

const ROLE_LABELS: Record<string, string> = {
  Admin: 'ผู้ดูแลระบบ',
  Teacher: 'ครู',
  Student: 'นักเรียน',
  Parent: 'ผู้ปกครอง',
};

interface NamedRecord {
  name?: string;
}

interface ViewedUser {
  username?: string;
  role?: string;
  email?: string | null;
  account?: { avatar?: string | null; phone?: string | null } | null;
  teacher?: {
    jobTitle?: string | null;
    academicStanding?: string | null;
    department?: NamedRecord | null;
    classrooms?: NamedRecord[];
  } | null;
  student?: { department?: NamedRecord | null; classroom?: NamedRecord | null } | null;
}

interface UserViewLeftProps {
  user?: ViewedUser | null;
  isLoading: boolean;
  image?: string;
  fullName: string;
}

const InfoRow = ({ label, value }: { label: string; value?: string | null }) => (
  <Box sx={{ display: 'flex', mb: 2 }}>
    <Typography sx={{ mr: 2, fontWeight: 500, fontSize: '0.875rem' }}>{label}:</Typography>
    <Typography variant='body2'>{value || '-'}</Typography>
  </Box>
);

const UserPhoto = ({ image, isLoading, fullName }: Omit<UserViewLeftProps, 'user'>) => {
  if (!image) {
    return (
      <CustomAvatar
        skin='light'
        variant='rounded'
        color='info'
        sx={{ width: 120, height: 120, fontWeight: 600, mb: 4, fontSize: '3rem' }}
      >
        {getInitials(fullName)}
      </CustomAvatar>
    );
  }

  if (isLoading) return <Skeleton variant='rounded' width={120} height={120} sx={{ mb: 4 }} />;

  return (
    <CustomAvatar
      src={image}
      variant='rounded'
      alt={fullName}
      sx={{ width: 120, height: 120, fontWeight: 600, mb: 4 }}
    />
  );
};

const StudentInfoRows = ({ student }: { student: NonNullable<ViewedUser['student']> }) => (
  <>
    <InfoRow label='ระดับชั้น' value={student.classroom?.name} />
    <InfoRow label='แผนกวิชา' value={student.department?.name} />
  </>
);

const TeacherInfoRows = ({ teacher }: { teacher: NonNullable<ViewedUser['teacher']> }) => {
  const classroomNames = Array.isArray(teacher.classrooms)
    ? teacher.classrooms.map((classroom) => classroom.name).join(', ')
    : '';

  return (
    <>
      <InfoRow label='ตำแหน่ง' value={teacher.jobTitle} />
      <InfoRow label='แผนกวิชา' value={teacher.department?.name} />
      {classroomNames && <InfoRow label='ห้องที่สอน' value={classroomNames} />}
      <InfoRow label='วิทยฐานะ' value={teacher.academicStanding} />
    </>
  );
};

const UserViewLeft = ({ user, isLoading, image, fullName }: UserViewLeftProps) => {
  if (!user) return null;

  const roleLabel = user.role ? (ROLE_LABELS[user.role] ?? user.role) : '-';

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardContent sx={{ pt: 15, display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
            <UserPhoto image={user.account?.avatar ? image : undefined} isLoading={isLoading} fullName={fullName} />
            <Typography component='h1' variant='h6'>
              {fullName}
            </Typography>
          </CardContent>

          <CardContent>
            <Box sx={{ pb: 1 }}>
              <InfoRow label='ชื่อผู้ใช้งาน' value={user.username} />
              <InfoRow label='บทบาท' value={roleLabel} />
              <InfoRow label='อีเมล' value={user.email} />
              <InfoRow label='เบอร์โทรศัพท์' value={user.account?.phone} />
              {user.student && <StudentInfoRows student={user.student} />}
              {user.teacher && <TeacherInfoRows teacher={user.teacher} />}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default UserViewLeft;
