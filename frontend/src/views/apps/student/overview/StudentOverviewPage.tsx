'use client';

import { useContext, useEffect, useState } from 'react';

import LeaderJob from '@/views/apps/reports/check-in/components/leader-job';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import CardAward from '@/views/apps/student/view/CardAward';
import CardMenu from '@/@core/components/card-statistics/card-menu';
import { CardMenuProps } from '@/@core/components/card-statistics/types';
import Grid from '@mui/material/Grid';
import Icon from '@/@core/components/icon';
import UserViewLeft from '@/views/apps/student/view/UserViewLeft';
import { shallow } from 'zustand/shallow';
import { useAuth } from '@/hooks/useAuth';
import useImageQuery from '@/hooks/useImageQuery';
import { useStudentStore } from '@/store/index';

const StudentOverviewPage = () => {
  // ** Hook
  const { user }: any = useAuth();

  const ability = useContext(AbilityContext);
  const filterAbility = (menu: CardMenuProps) => {
    return ability.can(menu?.navLink?.action, menu?.navLink?.subject);
  };

  const { getTrophyOverview, getTeacherClassroom }: any = useStudentStore(
    (state) => ({
      getTrophyOverview: state.getTrophyOverview,
      getTeacherClassroom: state.getTeacherClassroom,
    }),
    shallow,
  );

  const [trophyOverview, setTrophyOverview] = useState<any>(null);

  const [teacherClassroom, setTeacherClassroom] = useState<any>(null);
  const nameBody = [user?.account?.firstName, user?.account?.lastName].filter(Boolean).join(' ');
  const fullName = [user?.account?.title, nameBody].filter(Boolean).join('') || user?.username || '';
  const classroomName = user?.student?.classroom?.name;

  const { isLoading, image } = useImageQuery(user?.account?.avatar as string);

  const studentId = user?.student?.id;
  const classroomId = user?.student?.classroom?.id;

  useEffect(() => {
    if (!studentId) return;
    let ignore = false;

    getTrophyOverview(studentId).then((data: unknown) => {
      if (!ignore) setTrophyOverview(data);
    });

    return () => {
      ignore = true;
    };
  }, [getTrophyOverview, studentId]);

  useEffect(() => {
    if (!classroomId) return;
    let ignore = false;

    getTeacherClassroom(classroomId).then((data: unknown) => {
      if (!ignore) setTeacherClassroom(data);
    });

    return () => {
      ignore = true;
    };
  }, [getTeacherClassroom, classroomId]);

  const menuList: CardMenuProps[] = [
    {
      title: 'รายงานการเช็คชื่อ',
      subtitle: 'หน้าเสาธง',
      icon: <Icon icon='healthicons:i-schedule-school-date-time' />,
      navLink: {
        title: 'รายงานการเช็คชื่อ เช้า-เย็น',
        path: '/apps/reports/student/check-in-report',
        action: 'read',
        subject: 'student-check-in-report',
      },
    },
    {
      title: 'รายงานความดี',
      subtitle: 'ของฉัน',
      icon: <Icon icon='humbleicons:bulb' />,
      navLink: {
        title: 'Report ความประพฤติ',
        path: '/apps/reports/goodness/individual',
        action: 'read',
        subject: 'student-goodness-report',
      },
    },
    {
      title: 'รายงานความประพฤติ',
      subtitle: 'ของฉัน',
      icon: <Icon icon='fluent:people-error-24-regular' />,
      navLink: {
        title: 'Report ความประพฤติ',
        path: '/apps/reports/badness/individual',
        action: 'read',
        subject: 'student-badness-report',
      },
    },
    {
      title: 'เรียงลำดับ',
      subtitle: 'คะแนนความดี',
      icon: <Icon icon='game-icons:trophy' />,
      navLink: {
        title: 'เรียงลำดับ คะแนนความดี',
        path: '/apps/reports/goodness/summary',
        action: 'read',
        subject: 'student-goodness-summary-report',
      },
    },
    {
      title: 'เรียงลำดับ',
      subtitle: 'คะแนนความประพฤติ',
      icon: <Icon icon='icon-park-outline:bad-two' />,
      navLink: {
        title: 'เรียงลำดับ คะแนนตามความความประพฤติ',
        path: '/apps/reports/badness/summary',
        action: 'read',
        subject: 'student-badness-summary-report',
      },
    },
    {
      title: 'ประกาศ',
      subtitle: 'ผลการเรียน',
      icon: <Icon icon='ic:round-add-chart' />,
      navLink: {
        title: 'ประกาศ ผลการเรียน',
        path: 'https://student.vec.go.th/web/Login.htm?mode=indexStudent',
        action: 'read',
        subject: 'student-academic-performance-report',
      },
    },
  ];

  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12} sx={{ '&:empty': { display: 'none' } }}>
        <LeaderJob />
      </Grid>
      <Grid
        size={{
          xs: 12,
          md: 5,
          lg: 4,
        }}
      >
        <UserViewLeft
          classroomName={classroomName}
          fullName={fullName}
          image={image}
          isLoading={isLoading}
          isTrophyLoading={Boolean(studentId) && trophyOverview === null}
          isAdvisorLoading={Boolean(classroomId) && teacherClassroom === null}
          teacherClassroom={teacherClassroom ?? []}
          trophyOverview={trophyOverview}
          user={user}
        />
      </Grid>
      <Grid
        size={{
          xs: 12,
          md: 7,
          lg: 8,
        }}
      >
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {trophyOverview?.totalTrophy >= 1 && (
            <Grid size={12}>
              {user?.account ? <CardAward trophyOverview={trophyOverview} account={user.account} /> : null}
            </Grid>
          )}
          {menuList
            .filter((menu: CardMenuProps) => filterAbility(menu))
            .map((item, index) => (
              <Grid
                key={item.navLink?.path}
                sx={{ order: index }}
                size={{
                  xs: 6,
                  sm: 6,
                  md: 4,
                }}
              >
                <CardMenu title={item.title} subtitle={item.subtitle} icon={item.icon} navLink={item.navLink} />
              </Grid>
            ))}
        </Grid>
      </Grid>
    </Grid>
  );
};

export default StudentOverviewPage;
