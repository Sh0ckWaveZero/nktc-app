'use client';

import type { ReactNode } from 'react';
import { useMay } from '@/hooks/useMay';
import Can from '@/layouts/components/acl/Can';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import type { TeacherHomeOverview } from '../hooks/useTeacherHomeOverview';
import ProgressCard from './ProgressCard';
import StudentListCard from './StudentListCard';
import TodayCheckInCard from './TodayCheckInCard';
import { ClipboardCheck, HomeHeart, Trophy, AlertCircle } from '@/@core/components/icon/lucide';

const AdvisorClassroomSkeleton = () => (
  <>
    <Grid size={{ xs: 12, md: 6 }}>
      <Skeleton variant='rounded' height={220} />
    </Grid>
    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
      <Skeleton variant='rounded' height={220} />
    </Grid>
    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
      <Skeleton variant='rounded' height={220} />
    </Grid>
    <Grid size={{ xs: 12, md: 6 }}>
      <Skeleton variant='rounded' height={260} />
    </Grid>
    <Grid size={{ xs: 12, md: 6 }}>
      <Skeleton variant='rounded' height={260} />
    </Grid>
  </>
);

interface AdvisorClassroomSectionProps {
  overview: TeacherHomeOverview;
  /** Placed between today's figures and the student lists. */
  children?: ReactNode;
}

const AdvisorClassroomSection = ({ overview, children }: AdvisorClassroomSectionProps) => {
  const mayScreen = useMay('visits.create');
  if (overview.isLoading) {
    return (
      <>
        <AdvisorClassroomSkeleton />
        {children}
      </>
    );
  }

  if (overview.isStudentsError) {
    return (
      <>
        <Grid size={12}>
          <Alert severity='error'>โหลดข้อมูลนักเรียนไม่สำเร็จ ลองรีเฟรชหน้านี้อีกครั้ง</Alert>
        </Grid>
        {children}
      </>
    );
  }

  if (!overview.hasAdvisorClassroom) {
    return children;
  }

  const { today, checkIn, studentCount, visitProgress, studentsToFollowUp, topGoodnessStudents } = overview;
  const { isCheckInError, isVisitsError } = overview;

  return (
    <>
      <Can permission='attendance.read'>
        <Grid size={{ xs: 12, md: 6 }}>
          <TodayCheckInCard today={today} checkIn={checkIn} studentCount={studentCount} isError={isCheckInError} />
        </Grid>
      </Can>
      <Can permission='visits.read'>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <ProgressCard
            id='sdq'
            title='ประเมิน SDQ'
            icon={<ClipboardCheck />}
            color='warning'
            done={visitProgress.screened}
            total={visitProgress.total}
            isError={isVisitsError}
            actionLabel='เปิดแบบประเมิน SDQ'
            href={mayScreen ? '/apps/visit/sdq' : undefined}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <ProgressCard
            id='visit'
            title='เยี่ยมบ้าน'
            icon={<HomeHeart />}
            color='success'
            done={visitProgress.visited}
            total={visitProgress.total}
            isError={isVisitsError}
            actionLabel='เปิดรายการเยี่ยมบ้าน'
            href='/apps/visit/list'
          />
        </Grid>
      </Can>

      {children}

      <Grid size={{ xs: 12, md: 6 }}>
        <StudentListCard
          id='follow-up'
          title='พฤติกรรมไม่เหมาะสมตั้งแต่ 2 ครั้ง'
          icon={<AlertCircle />}
          color='error'
          emptyText='ไม่มีนักเรียนที่ถูกบันทึกตั้งแต่ 2 ครั้ง'
          rows={studentsToFollowUp}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <StudentListCard
          id='goodness'
          title='ทำความดีมากที่สุด'
          icon={<Trophy />}
          color='success'
          emptyText='ยังไม่มีบันทึกความดีของนักเรียนในห้อง'
          rows={topGoodnessStudents}
        />
      </Grid>
    </>
  );
};

export default AdvisorClassroomSection;
