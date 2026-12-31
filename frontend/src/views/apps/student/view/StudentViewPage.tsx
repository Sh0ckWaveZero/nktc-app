'use client';

import { useContext } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { DetailLayout } from '@/@core/components/detail-page';
import { DETAIL_NAV } from '@/@core/components/detail-page/constants';
import {
  AccountOutline,
  AccountSearchOutline,
  AlertOutline,
  HeartHandshake,
  IdCard,
  School,
  Trophy,
} from '@/@core/components/icon/lucide';
import PageHeader from '@/@core/components/page-header';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { useMay } from '@/hooks/useMay';
import { useStudentBadnessRecords, useDeleteBadnessRecord } from '@/hooks/queries/useBadness';
import { useStudentGoodnessRecords, useDeleteGoodnessRecord } from '@/hooks/queries/useGoodness';
import { useStudent, useStudentClassroomTeachers, useStudentTrophyOverview } from '@/hooks/queries/useStudents';
import useImageQuery from '@/hooks/useImageQuery';
import { useAuth } from '@/hooks/useAuth';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import Can from '@/layouts/components/acl/Can';
import type { DetailNavGroup } from '@/@core/components/detail-page';
import type { StudentBadnessRecord, StudentGoodnessRecord } from '@/types/apps/studentTypes';
import StudentBadnessSection from './components/StudentBadnessSection';
import StudentCertificateSection from './components/StudentCertificateSection';
import StudentEducationSection from './components/StudentEducationSection';
import StudentGoodnessSection from './components/StudentGoodnessSection';
import StudentPersonalSection from './components/StudentPersonalSection';
import StudentViewHeader from './components/StudentViewHeader';
import { useStudentReturnPath } from './useStudentReturnPath';
import { countLabel, toRecordList } from './utils/studentViewFormat';

interface StudentViewPageProps {
  id: string;
}

/** หน้าโหลดข้อมูลนักเรียน โครงเหมือนหน้าจริง มี h1 เดียวเสมอ */
const StudentViewSkeleton = () => (
  <Stack spacing={{ xs: 4, md: 6 }} role='status' aria-busy='true' aria-label='กำลังโหลดข้อมูลนักเรียน'>
    <Box>
      <Stack direction='row' sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Skeleton variant='rounded' width={104} height={36} />
        <Skeleton variant='rounded' width={124} height={36} />
      </Stack>
      <Card sx={{ overflow: 'hidden' }}>
        <Box
          sx={{
            p: { xs: 4, sm: 5 },
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', xl: 'minmax(0, 1fr) minmax(26rem, 44%)' },
            gap: { xs: 4, xl: 6 },
            alignItems: 'center',
          }}
        >
          <Stack direction='row' spacing={{ xs: 3, sm: 4 }} sx={{ alignItems: 'center' }}>
            <Skeleton
              variant='circular'
              sx={{ width: { xs: 56, sm: 76 }, height: { xs: 56, sm: 76 }, flexShrink: 0 }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography component='h1' variant='h5' aria-label='กำลังโหลดข้อมูลนักเรียน' sx={{ lineHeight: 1.3 }}>
                <Skeleton variant='text' width='55%' />
              </Typography>
              <Skeleton variant='text' width='70%' sx={{ mt: 1 }} />
            </Box>
          </Stack>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: { xs: 1.5, sm: 2 } }}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant='rounded' height={68} />
            ))}
          </Box>
        </Box>
      </Card>
    </Box>

    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: `${DETAIL_NAV.width}px minmax(0, 1fr)` },
        columnGap: 6,
        rowGap: 3,
        alignItems: 'start',
      }}
    >
      <Stack direction={{ xs: 'row', lg: 'column' }} spacing={1} sx={{ overflow: 'hidden' }}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} variant='rounded' height={36} sx={{ width: { xs: 120, lg: '100%' }, flexShrink: 0 }} />
        ))}
      </Stack>
      <Stack spacing={{ xs: 4, md: 6 }}>
        {Array.from({ length: 2 }).map((_, cardIndex) => (
          <Card key={cardIndex}>
            <CardContent>
              <Stack direction='row' spacing={2.5} sx={{ alignItems: 'center', mb: 4 }}>
                <Skeleton variant='rounded' width={40} height={40} />
                <Skeleton variant='text' width={160} height={28} />
              </Stack>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
                  gap: 4,
                }}
              >
                {Array.from({ length: 6 }).map((_, fieldIndex) => (
                  <Box key={fieldIndex}>
                    <Skeleton variant='text' width='40%' height={20} />
                    <Skeleton variant='text' width='80%' height={24} />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  </Stack>
);

/** หน้าเมื่อโหลดข้อมูลนักเรียนไม่สำเร็จ */
const StudentViewError = () => {
  const backPath = useStudentReturnPath();
  return (
    <Stack spacing={{ xs: 4, md: 6 }}>
      <PageHeader
        id='student-view-error-header'
        icon={<AccountOutline />}
        title='ข้อมูลนักเรียน'
        breadcrumb={[{ label: 'รายชื่อนักเรียน', href: '/apps/student/list' }, { label: 'ไม่พบข้อมูล' }]}
      />
      <Card>
        <CardContent
          sx={{
            py: { xs: 8, sm: 10 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 2,
          }}
        >
          <Box
            aria-hidden='true'
            sx={(theme) => ({
              width: 56,
              height: 56,
              borderRadius: SHAPE_TOKENS.circle,
              display: 'grid',
              placeItems: 'center',
              backgroundColor: DESIGN_COLORS.softStatus.neutral.light[0],
              color: DESIGN_COLORS.softStatus.neutral.light[1],
              ...theme.applyStyles('dark', {
                backgroundColor: DESIGN_COLORS.softStatus.neutral.dark[0],
                color: DESIGN_COLORS.softStatus.neutral.dark[1],
              }),
            })}
          >
            <AccountSearchOutline fontSize={28} />
          </Box>
          <Typography variant='h6' component='h2' sx={{ fontWeight: 600 }}>
            ไม่พบข้อมูลนักเรียน
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 400 }}>
            รายการนี้อาจถูกลบ หรือคุณไม่มีสิทธิ์เข้าถึง
          </Typography>
          <Button
            id='student-view-back-button'
            component={Link}
            replace
            href={backPath}
            variant='outlined'
            sx={{ mt: 2 }}
          >
            {backPath === '/apps/student/list' ? 'กลับไปรายชื่อนักเรียน' : 'ย้อนกลับ'}
          </Button>
        </CardContent>
      </Card>
    </Stack>
  );
};

interface NavGroupsInput {
  /** null when the role may not read these records */
  goodnessCount: number | null;
  badnessCount: number | null;
  isEligibleForCertificate: boolean;
}

const getNavGroups = ({ goodnessCount, badnessCount, isEligibleForCertificate }: NavGroupsInput): DetailNavGroup[] => {
  const recordItems: DetailNavGroup['items'] = [
    ...(goodnessCount !== null
      ? [
          {
            id: 'student-goodness-section',
            label: countLabel('บันทึกความดี', goodnessCount),
            icon: <HeartHandshake />,
          },
        ]
      : []),
    ...(badnessCount !== null
      ? [
          {
            id: 'student-badness-section',
            label: countLabel('บันทึกความประพฤติ', badnessCount),
            icon: <AlertOutline />,
          },
        ]
      : []),
  ];
  return [
    {
      label: 'ข้อมูลนักเรียน',
      items: [
        { id: 'student-personal-section', label: 'ข้อมูลส่วนตัว', icon: <IdCard /> },
        { id: 'student-education-section', label: 'ข้อมูลการศึกษา', icon: <School /> },
      ],
    },
    ...(recordItems.length > 0 ? [{ label: 'ความประพฤติ', items: recordItems }] : []),
    ...(isEligibleForCertificate
      ? [{ label: 'เอกสาร', items: [{ id: 'student-certificate-section', label: 'เกียรติบัตร', icon: <Trophy /> }] }]
      : []),
  ];
};

/** หน้าดูข้อมูลนักเรียนรายคน ประกอบส่วนหัว การ์ดรายส่วน และเมนูนำทางส่วน */
const StudentViewPage = ({ id }: StudentViewPageProps) => {
  const ability = useContext(AbilityContext);
  const { user: authUser } = useAuth();
  const mayReadGoodness = useMay('goodness.read');
  const mayReadBadness = useMay('badness.read');
  const { data: student, isLoading: isStudentLoading, isError: isStudentError } = useStudent(id);
  const { data: trophyOverview, isLoading: isTrophyLoading } = useStudentTrophyOverview(id);
  const { data: advisorsData = [], isLoading: isAdvisorsLoading } = useStudentClassroomTeachers(
    student?.classroom?.classroomId ?? '',
  );
  const avatarUrl = student?.user?.account?.avatar ?? '';
  const { image, isLoading: isImageLoading } = useImageQuery(avatarUrl);
  const {
    data: goodnessData,
    isLoading: isGoodnessLoading,
    isError: isGoodnessError,
  } = useStudentGoodnessRecords(id, 0, 30, { enabled: mayReadGoodness });
  const {
    data: badnessData,
    isLoading: isBadnessLoading,
    isError: isBadnessError,
  } = useStudentBadnessRecords(id, 0, 30, { enabled: mayReadBadness });
  const { mutate: deleteGoodness } = useDeleteGoodnessRecord();
  const { mutate: deleteBadness } = useDeleteBadnessRecord();

  if (isStudentError) {
    return <StudentViewError />;
  }
  if (isStudentLoading || !student) {
    return <StudentViewSkeleton />;
  }

  const goodnessRecords = toRecordList<StudentGoodnessRecord>(goodnessData);
  const badnessRecords = toRecordList<StudentBadnessRecord>(badnessData);
  const isEligibleForCertificate =
    trophyOverview !== undefined &&
    trophyOverview.totalTrophy > 0 &&
    trophyOverview.goodScore > trophyOverview.badScore;
  const canEdit = ability.can('update', 'student-edit-page');
  const navGroups = getNavGroups({
    goodnessCount: mayReadGoodness ? goodnessRecords.length : null,
    badnessCount: mayReadBadness ? badnessRecords.length : null,
    isEligibleForCertificate,
  });

  return (
    <Stack id='student-view-container' spacing={{ xs: 4, md: 6 }}>
      <StudentViewHeader
        student={student}
        trophyOverview={trophyOverview}
        isTrophyLoading={isTrophyLoading}
        image={avatarUrl ? image : null}
        isImageLoading={isImageLoading}
        canEdit={canEdit}
      />
      <DetailLayout id='student-view-sections' ariaLabel='ส่วนของหน้าข้อมูลนักเรียน' groups={navGroups}>
        <StudentPersonalSection student={student} />
        <StudentEducationSection student={student} advisors={advisorsData} isAdvisorsLoading={isAdvisorsLoading} />
        <Can permission='goodness.read'>
          <StudentGoodnessSection
            records={goodnessRecords}
            isLoading={isGoodnessLoading}
            isError={isGoodnessError}
            user={authUser}
            onDeleted={deleteGoodness}
          />
        </Can>
        <Can permission='badness.read'>
          <StudentBadnessSection
            records={badnessRecords}
            isLoading={isBadnessLoading}
            isError={isBadnessError}
            user={authUser}
            onDeleted={deleteBadness}
          />
        </Can>
        {isEligibleForCertificate ? (
          <StudentCertificateSection account={student.user.account} trophyOverview={trophyOverview} />
        ) : null}
      </DetailLayout>
    </Stack>
  );
};

export default StudentViewPage;
