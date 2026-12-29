'use client';

import Link from 'next/link';
import Button from '@mui/material/Button';

import { useSearchParams } from 'next/navigation';
import { Avatar, Box, Card, Skeleton, Stack, Typography } from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { studentReturnPath } from '@/utils/student-profile-navigation';
import { AlertCircle, HandHeart, PencilLine, Trophy } from '@/@core/components/icon/lucide';
import { getInitials } from '@/@core/utils/get-initials';
import type { StudentData, StudentTrophyOverview } from '@/types/apps/studentTypes';
import { getClassroomLabel, getStudentFullName, getStudentStatusInfo } from '../utils/studentViewFormat';

interface StudentViewHeaderProps {
  student: StudentData;
  trophyOverview: StudentTrophyOverview | undefined;
  isTrophyLoading: boolean;
  image: string | null;
  isImageLoading: boolean;
  canEdit: boolean;
}

/** ส่วนหัวของหน้าข้อมูลนักเรียน มีเส้นทาง รูปประจำตัว ชื่อ สถานะ ปุ่มแก้ไข และคะแนนสรุป */
const StudentViewHeader = ({
  student,
  trophyOverview,
  isTrophyLoading,
  image,
  isImageLoading,
  canEdit,
}: StudentViewHeaderProps) => {
  const account = student.user.account;
  const fullName = getStudentFullName(student);
  const statusInfo = getStudentStatusInfo(student.status);
  const goodScore = trophyOverview?.goodScore;
  const badScore = trophyOverview?.badScore;

  const backPath = studentReturnPath(useSearchParams()?.get('returnTo'));
  const room = getClassroomLabel(student);
  const program = student.program?.name;
  const stats = [
    { label: 'โล่', value: trophyOverview?.totalTrophy ?? '-', icon: <Trophy /> },
    { label: 'ความดี', value: goodScore === undefined ? '-' : goodScore > 0 ? `+${goodScore}` : 0, icon: <HandHeart /> },
    {
      label: 'ความประพฤติ',
      value: badScore === undefined ? '-' : badScore > 0 ? `-${badScore}` : 0,
      icon: <AlertCircle />,
    },
  ];
  return (
    <Box id='student-view-header'>
      <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Button
          id='student-view-back-button'
          component={Link}
          replace
          href={backPath}
          startIcon={<ArrowLeft size={18} />}
          color='inherit'
        >
          ย้อนกลับ
        </Button>
        {canEdit && (
          <Button
            id='student-edit-button'
            component={Link}
            href={`/apps/student/edit/${student.id}`}
            variant='contained'
            disableElevation
            startIcon={<PencilLine />}
          >
            แก้ไขข้อมูล
          </Button>
        )}
      </Stack>
      <Card
        variant='outlined'
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) minmax(22rem, 38%)' },
          alignItems: 'center',
          p: { xs: 4, md: 5 },
          gap: 4,
        }}
      >
        <Stack direction='row' spacing={4} sx={{ alignItems: 'center' }}>
          {isImageLoading ? (
            <Skeleton
              variant='circular'
              sx={{ width: { xs: 52, sm: 72 }, height: { xs: 52, sm: 72 }, flexShrink: 0 }}
            />
          ) : (
            <Avatar
              src={image || undefined}
              alt=''
              sx={{
                width: { xs: 52, sm: 72 },
                height: { xs: 52, sm: 72 },
                bgcolor: 'action.selected',
                color: 'primary.main',
                fontWeight: 600,
              }}
            >
              {getInitials(`${account.firstName} ${account.lastName}`)}
            </Avatar>
          )}
          <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Stack direction='row' sx={{ gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography component='h1' variant='h5' sx={{ fontWeight: 600 }}>
                {fullName}
              </Typography>
              <StatusBadge id='student-status-chip' label={statusInfo.label} tone={statusInfo.chipColor} />
            </Stack>
            <Stack direction='row' sx={{ columnGap: 3, rowGap: 1, flexWrap: 'wrap', mt: 1, color: 'text.secondary' }}>
              <Typography variant='body2'>รหัสนักเรียน {student.studentId}</Typography>
              {room && <Typography variant='body2'>{room}</Typography>}
              {program && !room.includes(program) && <Typography variant='body2'>{program}</Typography>}
            </Stack>
          </Box>
        </Stack>
        <Box
          component='dl'
          sx={{
            m: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(3,1fr)',
            borderTop: { xs: 1, md: 0 },
            borderColor: { xs: 'divider', md: 'divider' },
            pt: { xs: 3, md: 0 },
          }}
        >
          {stats.map(({ label, value, icon }) => (
            <Box key={label} sx={{ textAlign: 'center', '& + &': { borderLeft: 1, borderColor: 'divider' } }}>
              <Typography
                component='dt'
                variant='body2'
                color='text.secondary'
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  flexWrap: 'wrap',
                  '& svg': { width: 17, height: 17, display: { xs: 'none', sm: 'block' } },
                }}
              >
                {icon}
                {label}
              </Typography>
              <Typography
                component='dd'
                variant='h5'
                sx={{ m: 0, mt: 1, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
              >
                {isTrophyLoading ? <Skeleton width={36} sx={{ mx: 'auto' }} /> : value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Card>
    </Box>
  );
};
export default StudentViewHeader;
