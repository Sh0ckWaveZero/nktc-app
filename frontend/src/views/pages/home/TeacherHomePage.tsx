'use client';

import { useContext } from 'react';

import Grid from '@mui/material/Grid';
import { NoAttendanceTask } from '@/components/no-advisor-classroom';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import AttendanceTasks from '@/views/apps/reports/check-in/components/attendance-tasks';
import AdvisorClassroomSection from './components/AdvisorClassroomSection';
import RecordActions from './components/record-actions';
import ShortcutsCard from './components/ShortcutsCard';
import { useTeacherHomeOverview } from './hooks/useTeacherHomeOverview';
import { getReadableShortcutGroups, getRecordActions } from './teacher-home-shortcuts';
import PageHeader from '@/@core/components/page-header';
import { ViewDashboardOutline } from '@/@core/components/icon/lucide';

const TeacherHomePage = () => {
  const auth = useAuth();
  const { isTeacher } = useRole();
  const ability = useContext(AbilityContext);

  const overview = useTeacherHomeOverview();
  const { classroomNames, hasAdvisorClassroom, isLoading, isStudentsError } = overview;
  const hasNoClassroom = !hasAdvisorClassroom && !isLoading && !isStudentsError;

  const mayUseClassroomPages = !isTeacher || hasAdvisorClassroom;
  const shortcutGroups = getReadableShortcutGroups(ability, mayUseClassroomPages);
  const recordActions = getRecordActions(ability, mayUseClassroomPages);
  const records = recordActions.length > 0 && (
    <Grid size={12}>
      <RecordActions actions={recordActions} />
    </Grid>
  );

  const account = auth?.user?.account;
  const fullName = `${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim();

  return (
    <Grid container spacing={{ xs: 4, md: 6 }} id='teacher-home-page'>
      <Grid size={12}>
        <PageHeader
          title={`สวัสดี ${isTeacher ? `ครู${fullName}` : fullName}`}
          icon={<ViewDashboardOutline />}
          facts={[
            classroomNames && `ครูที่ปรึกษา ${classroomNames}`,
            apiConfig.educationYears && `ปีการศึกษา ${apiConfig.educationYears}`,
          ]}
        />
      </Grid>

      {isTeacher && (
        <Grid size={12} sx={{ '&:empty': { display: 'none' } }}>
          <AttendanceTasks home empty={hasNoClassroom ? <NoAttendanceTask title='วันนี้ไม่มีงานเช็กชื่อ' /> : undefined} />
        </Grid>
      )}
      {isTeacher ? <AdvisorClassroomSection overview={overview}>{records}</AdvisorClassroomSection> : records}

      {shortcutGroups.length > 0 && (
        <Grid size={12}>
          <ShortcutsCard groups={shortcutGroups} />
        </Grid>
      )}
    </Grid>
  );
};

export default TeacherHomePage;
