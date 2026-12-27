'use client';

import { useContext } from 'react';

import Grid from '@mui/material/Grid';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import AdvisorClassroomSection from './components/AdvisorClassroomSection';
import ShortcutsCard from './components/ShortcutsCard';
import { useTeacherHomeOverview } from './hooks/useTeacherHomeOverview';
import { getReadableShortcutGroups } from './teacher-home-shortcuts';
import PageHeader from '@/@core/components/page-header';
import { ViewDashboardOutline } from '@/@core/components/icon/lucide';

const TeacherHomePage = () => {
  const auth = useAuth();
  const { isTeacher } = useRole();
  const ability = useContext(AbilityContext);

  const overview = useTeacherHomeOverview();
  const { classroomNames } = overview;

  const shortcutGroups = getReadableShortcutGroups(ability);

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

      {isTeacher && <AdvisorClassroomSection overview={overview} />}

      {shortcutGroups.length > 0 && (
        <Grid size={12}>
          <ShortcutsCard groups={shortcutGroups} />
        </Grid>
      )}
    </Grid>
  );
};

export default TeacherHomePage;
