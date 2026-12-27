'use client';

import { useContext } from 'react';

import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import AdvisorClassroomSection from './components/AdvisorClassroomSection';
import ShortcutsCard from './components/ShortcutsCard';
import { useTeacherHomeOverview } from './hooks/useTeacherHomeOverview';
import { getReadableShortcutGroups } from './teacher-home-shortcuts';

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
