import { useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';

import { useStudentBadnessRecords, useDeleteBadnessRecord } from '@/hooks/queries/useBadness';
import { useStudentGoodnessRecords, useDeleteGoodnessRecord } from '@/hooks/queries/useGoodness';
import type { useStudentTrophyOverview } from '@/hooks/queries/useStudents';
import { useAuth } from '@/hooks/useAuth';
import type { StudentData } from '@/types/apps/studentTypes';
import CardAward from '../CardAward';
import TimelineBadness from '../TimelineBadness';
import TimelineGoodness from '../TimelineGoodness';
import StudentDetailCard from './StudentDetailCard';

const MuiTabList = styled(TabList)(({ theme }) => ({
  '& .MuiTabs-indicator': { display: 'none' },
  '& .Mui-selected': {
    backgroundColor: theme.palette.primary.main,
    color: `${theme.palette.primary.contrastText} !important`,
  },
  '& .MuiTab-root': {
    minWidth: 65,
    minHeight: 38,
    paddingTop: theme.spacing(2.5),
    paddingBottom: theme.spacing(2.5),
    borderRadius: theme.shape.borderRadius,
    [theme.breakpoints.up('sm')]: { minWidth: 130 },
  },
}));

const EmptyState = ({ label }: { label: string }) => (
  <Typography variant='body2' sx={{ py: 14, textAlign: 'center', color: 'text.secondary' }}>
    {label}
  </Typography>
);

const toRecords = (response: unknown): unknown[] => {
  if (Array.isArray(response)) return response;

  return (response as { data?: unknown[] } | undefined)?.data ?? [];
};

const getTabLabel = (label: string, count: number) => (count > 0 ? `${label} (${count})` : label);

interface StudentRecordTabsProps {
  studentId: string;
  student?: StudentData;
  trophyOverview: ReturnType<typeof useStudentTrophyOverview>['data'];
}

const StudentRecordTabs = ({ studentId, student, trophyOverview }: StudentRecordTabsProps) => {
  const [activeTab, setActiveTab] = useState('overview');
  const { user: authUser } = useAuth();
  const { data: goodnessData } = useStudentGoodnessRecords(studentId, 0, 30);
  const { data: badnessData } = useStudentBadnessRecords(studentId, 0, 30);
  const { mutate: deleteGoodness } = useDeleteGoodnessRecord();
  const { mutate: deleteBadness } = useDeleteBadnessRecord();

  const goodnessRecords = toRecords(goodnessData);
  const badnessRecords = toRecords(badnessData);
  const isEligibleForAward =
    trophyOverview && trophyOverview.totalTrophy > 0 && trophyOverview.goodScore > trophyOverview.badScore;

  return (
    <TabContext value={activeTab}>
      <MuiTabList
        variant='scrollable'
        scrollButtons='auto'
        onChange={(_, v: string) => setActiveTab(v)}
        aria-label='ข้อมูลนักเรียน'
      >
        <Tab id='student-overview-tab' value='overview' label='ภาพรวม' />
        <Tab id='student-goodness-tab' value='goodness' label={getTabLabel('ความดี', goodnessRecords.length)} />
        <Tab id='student-badness-tab' value='badness' label={getTabLabel('ความประพฤติ', badnessRecords.length)} />
      </MuiTabList>

      <Box sx={{ mt: 6 }}>
        <TabPanel sx={{ p: 0 }} value='overview'>
          <Grid container spacing={4}>
            {isEligibleForAward && (
              <Grid size={12}>
                {student ? <CardAward trophyOverview={trophyOverview} account={student.user.account} /> : null}
              </Grid>
            )}
            <Grid size={12}>
              <StudentDetailCard student={student} />
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel sx={{ p: 0 }} value='goodness'>
          {goodnessRecords.length === 0 ? (
            <EmptyState label='ยังไม่มีบันทึกความดี' />
          ) : (
            <TimelineGoodness info={goodnessRecords} user={authUser} onDeleted={deleteGoodness} />
          )}
        </TabPanel>

        <TabPanel sx={{ p: 0 }} value='badness'>
          {badnessRecords.length === 0 ? (
            <EmptyState label='ยังไม่มีบันทึกความประพฤติ' />
          ) : (
            <TimelineBadness info={badnessRecords} user={authUser} onDeleted={deleteBadness} />
          )}
        </TabPanel>
      </Box>
    </TabContext>
  );
};

export default StudentRecordTabs;
