'use client';

import { useContext, useMemo } from 'react';
import NextLink from 'next/link';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ChevronRight from 'mdi-material-ui/ChevronRight';

import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { apiConfig } from '@/configs/api';
import { useCheckInReportsByClassrooms } from '@/hooks/queries/useCheckIn';
import { useTeacherStudents } from '@/hooks/queries/useTeachers';
import { useTeacherVisitStudents } from '@/hooks/queries/useVisits';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { AbilityContext } from '@/layouts/components/acl/Can';
import { getAdvisorClassroomIds } from '@/utils/advisor-classrooms';
import { toApiDate } from '@/utils/datetime';

import {
  getAttendanceRate,
  getStudentsToFollowUp,
  getTopGoodnessStudents,
  getVisitProgress,
  type AdvisorClassroom,
  type StudentBehaviorRow,
} from './teacher-home.utils';

interface Shortcut {
  id: string;
  title: string;
  path: string;
  subject: string;
}

const SHORTCUT_GROUPS: { id: string; title: string; items: Shortcut[] }[] = [
  {
    id: 'record',
    title: 'บันทึก',
    items: [
      {
        id: 'activity-check-in',
        title: 'เช็คชื่อกิจกรรม',
        path: '/apps/reports/activity-check-in',
        subject: 'activity-check-in-page',
      },
      {
        id: 'goodness-individual',
        title: 'ความดี รายบุคคล',
        path: '/apps/record-goodness/individual',
        subject: 'record-goodness-page',
      },
      {
        id: 'goodness-group',
        title: 'ความดี รายกลุ่ม',
        path: '/apps/record-goodness/group',
        subject: 'record-goodness-page',
      },
      {
        id: 'badness-individual',
        title: 'พฤติกรรมไม่เหมาะสม รายบุคคล',
        path: '/apps/record-badness/individual',
        subject: 'record-badness-page',
      },
      {
        id: 'badness-group',
        title: 'พฤติกรรมไม่เหมาะสม รายกลุ่ม',
        path: '/apps/record-badness/group',
        subject: 'record-badness-page',
      },
    ],
  },
  {
    id: 'check-in-report',
    title: 'รายงานการเช็คชื่อ',
    items: [
      {
        id: 'check-in-daily',
        title: 'เสาธง รายวัน',
        path: '/apps/reports/activity-check-in/daily',
        subject: 'report-check-in-daily-page',
      },
      {
        id: 'check-in-summary',
        title: 'เสาธง สรุป',
        path: '/apps/reports/check-in/summary',
        subject: 'report-check-in-page',
      },
      {
        id: 'activity-daily',
        title: 'กิจกรรม รายวัน',
        path: '/apps/reports/check-in/daily',
        subject: 'daily-check-in-report-activity-page',
      },
      {
        id: 'activity-summary',
        title: 'กิจกรรม สรุป',
        path: '/apps/reports/activity-check-in/summary',
        subject: 'activity-check-in-page',
      },
    ],
  },
  {
    id: 'behavior-report',
    title: 'รายงานความประพฤติ',
    items: [
      {
        id: 'goodness-all',
        title: 'ความดีทั้งหมด',
        path: '/apps/reports/goodness/all',
        subject: 'report-goodness-page',
      },
      {
        id: 'goodness-rank',
        title: 'อันดับคะแนนความดี',
        path: '/apps/reports/goodness/summary',
        subject: 'student-goodness-summary-report',
      },
      {
        id: 'badness-all',
        title: 'พฤติกรรมไม่เหมาะสมทั้งหมด',
        path: '/apps/reports/badness/all',
        subject: 'report-badness-page',
      },
      {
        id: 'badness-rank',
        title: 'อันดับคะแนนพฤติกรรมไม่เหมาะสม',
        path: '/apps/reports/badness/summary',
        subject: 'student-badness-summary-report',
      },
    ],
  },
];

const cardColumnSx = {
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 3,
} as const;

interface ProgressCardProps {
  id: string;
  title: string;
  done: number;
  total: number;
  isError: boolean;
  actionLabel: string;
  href: string;
}

const ProgressCard = ({ id, title, done, total, isError, actionLabel, href }: ProgressCardProps) => (
  <Card id={`teacher-home-${id}-card`} sx={{ height: '100%' }}>
    <CardContent sx={cardColumnSx}>
      <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
      {isError ? (
        <Typography variant='body2'>โหลดข้อมูลไม่สำเร็จ</Typography>
      ) : (
        <>
          <Typography variant='h5' component='p'>
            {done} จาก {total} คน
          </Typography>
          <LinearProgress
            variant='determinate'
            value={total > 0 ? (done / total) * 100 : 0}
            aria-label={title}
            sx={{ width: '100%' }}
          />
        </>
      )}
      <Button
        id={`teacher-home-${id}-button`}
        component={NextLink}
        href={href}
        variant='outlined'
        size='small'
        sx={{ mt: 'auto' }}
      >
        {actionLabel}
      </Button>
    </CardContent>
  </Card>
);

interface StudentListCardProps {
  id: string;
  title: string;
  emptyText: string;
  rows: StudentBehaviorRow[];
}

const StudentListCard = ({ id, title, emptyText, rows }: StudentListCardProps) => (
  <Card id={`teacher-home-${id}-card`} sx={{ height: '100%' }}>
    <CardHeader title={title} sx={{ px: 6 }} slotProps={{ title: { variant: 'h6', component: 'h2' } }} />
    {rows.length === 0 ? (
      <CardContent sx={{ pt: 0 }}>
        <Typography variant='body2'>{emptyText}</Typography>
      </CardContent>
    ) : (
      <List disablePadding sx={{ pb: 2 }}>
        {rows.map((row) => (
          <ListItem key={row.id} disablePadding>
            <ListItemButton
              id={`teacher-home-${id}-${row.id}`}
              component={NextLink}
              href={`/apps/student/view/${row.id}`}
              sx={{ px: 6, gap: 3 }}
            >
              <ListItemText primary={row.name} secondary={row.studentId} />
              <Typography variant='body2' sx={{ flexShrink: 0 }}>
                {row.count} ครั้ง
              </Typography>
              <ChevronRight fontSize='small' />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    )}
  </Card>
);

const TeacherHomePage = () => {
  const auth = useAuth();
  const { isTeacher } = useRole();
  const ability = useContext(AbilityContext);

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
    enabled: Boolean(auth.isInitialized && !auth.loading && isTeacher),
    advisorClassroomIds,
  });

  const today = useMemo(() => toApiDate(new Date()), []);
  const {
    data: checkIn,
    isLoading: isLoadingCheckIn,
    isError: isCheckInError,
  } = useCheckInReportsByClassrooms({ teacherId, classroomIds: advisorClassroomIds, date: today });

  const attendanceRate = getAttendanceRate(checkIn);
  const visitProgress = useMemo(() => getVisitProgress(visitStudents), [visitStudents]);
  const studentsToFollowUp = useMemo(() => getStudentsToFollowUp(students), [students]);
  const topGoodnessStudents = useMemo(() => getTopGoodnessStudents(students), [students]);

  const shortcutGroups = SHORTCUT_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => ability.can('read', item.subject)),
  })).filter((group) => group.items.length > 0);

  const isLoading = isLoadingStudents || isLoadingVisits || isLoadingCheckIn;
  const hasAdvisorClassroom = advisorClassroomIds.length > 0;
  const account = auth?.user?.account;
  const fullName = `${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim();
  const isCheckedToday = checkIn.totalChecked > 0;
  const uncheckedCount = students.length - checkIn.totalChecked;

  const attendanceFacts = [
    { label: 'มา', count: checkIn.present.length, color: 'success.main' },
    { label: 'สาย', count: checkIn.late.length, color: 'warning.main' },
    { label: 'ลา', count: checkIn.leave.length, color: 'info.main' },
    { label: 'ขาด', count: checkIn.absent.length, color: 'error.main' },
    ...(checkIn.internship.length > 0
      ? [{ label: 'ฝึกงาน', count: checkIn.internship.length, color: 'text.disabled' }]
      : []),
  ];

  return (
    <Grid container spacing={6} id='teacher-home-page'>
      <Grid size={12}>
        <Typography component='h1' variant='h5'>
          สวัสดี {isTeacher ? `ครู${fullName}` : fullName}
        </Typography>
        <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1, mt: 1 }}>
          {classroomNames && <Typography variant='body2'>ครูที่ปรึกษา {classroomNames}</Typography>}
          {apiConfig.educationYears && <Typography variant='body2'>ปีการศึกษา {apiConfig.educationYears}</Typography>}
        </Stack>
      </Grid>

      {isTeacher && isLoading && (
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
      )}

      {isTeacher && !isLoading && isStudentsError && (
        <Grid size={12}>
          <Alert severity='error'>โหลดข้อมูลนักเรียนไม่สำเร็จ ลองรีเฟรชหน้านี้อีกครั้ง</Alert>
        </Grid>
      )}

      {isTeacher && !isLoading && !isStudentsError && !hasAdvisorClassroom && (
        <Grid size={12}>
          <Alert severity='info'>ยังไม่มีห้องที่ปรึกษา ติดต่อผู้ดูแลระบบเพื่อกำหนดห้องเรียน</Alert>
        </Grid>
      )}

      {isTeacher && !isLoading && !isStudentsError && hasAdvisorClassroom && (
        <>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card id='teacher-home-check-in-card' sx={{ height: '100%' }}>
              <CardContent sx={cardColumnSx}>
                <Stack
                  direction='row'
                  useFlexGap
                  sx={{ width: '100%', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 4 }}
                >
                  <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500 }}>
                    เช็คชื่อหน้าเสาธงวันนี้
                  </Typography>
                  <Typography variant='body2'>{formatThaiDate(new Date(`${today}T00:00:00`))}</Typography>
                </Stack>

                {isCheckInError && <Typography variant='body2'>โหลดข้อมูลไม่สำเร็จ</Typography>}

                {!isCheckInError && !isCheckedToday && (
                  <Typography variant='h5' component='p'>
                    ยังไม่ได้เช็คชื่อ
                  </Typography>
                )}

                {!isCheckInError && isCheckedToday && (
                  <>
                    {attendanceRate !== null && (
                      <Typography variant='h4' component='p'>
                        มาเรียน {attendanceRate}%
                      </Typography>
                    )}
                    <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1 }}>
                      {attendanceFacts.map((fact) => (
                        <Stack key={fact.label} direction='row' sx={{ alignItems: 'center', gap: 1.5 }}>
                          <Box aria-hidden sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: fact.color }} />
                          <Typography variant='body2'>
                            {fact.label} {fact.count}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                    {uncheckedCount > 0 && <Typography variant='body2'>ยังไม่ได้เช็คชื่ออีก {uncheckedCount} คน</Typography>}
                  </>
                )}

                <Button
                  id='teacher-home-check-in-button'
                  component={NextLink}
                  href='/apps/reports/check-in'
                  variant='contained'
                  sx={{ mt: 'auto' }}
                >
                  {isCheckedToday ? 'ดูการเช็คชื่อวันนี้' : 'เช็คชื่อหน้าเสาธง'}
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ProgressCard
              id='sdq'
              title='ประเมิน SDQ'
              done={visitProgress.screened}
              total={visitProgress.total}
              isError={isVisitsError}
              actionLabel='เปิดแบบประเมิน SDQ'
              href='/apps/visit/sdq'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ProgressCard
              id='visit'
              title='เยี่ยมบ้าน'
              done={visitProgress.visited}
              total={visitProgress.total}
              isError={isVisitsError}
              actionLabel='เปิดรายการเยี่ยมบ้าน'
              href='/apps/visit/list'
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <StudentListCard
              id='follow-up'
              title='พฤติกรรมไม่เหมาะสมตั้งแต่ 2 ครั้ง'
              emptyText='ไม่มีนักเรียนที่ถูกบันทึกตั้งแต่ 2 ครั้ง'
              rows={studentsToFollowUp}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <StudentListCard
              id='goodness'
              title='ทำความดีมากที่สุด'
              emptyText='ยังไม่มีบันทึกความดีของนักเรียนในห้อง'
              rows={topGoodnessStudents}
            />
          </Grid>
        </>
      )}

      {shortcutGroups.length > 0 && (
        <Grid size={12}>
          <Card id='teacher-home-shortcuts-card'>
            <CardContent>
              <Grid container spacing={6}>
                {shortcutGroups.map((group) => (
                  <Grid key={group.id} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500, mb: 1 }}>
                      {group.title}
                    </Typography>
                    <List disablePadding>
                      {group.items.map((item) => (
                        <ListItem key={item.id} disablePadding>
                          <ListItemButton
                            id={`teacher-home-shortcut-${item.id}`}
                            component={NextLink}
                            href={item.path}
                            sx={{ px: 0 }}
                          >
                            <ListItemText primary={item.title} slotProps={{ primary: { variant: 'body2' } }} />
                            <ChevronRight fontSize='small' />
                          </ListItemButton>
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  );
};

export default TeacherHomePage;
