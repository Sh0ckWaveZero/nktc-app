import { useState, type ComponentProps } from 'react';
import { Button, Card, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import httpClient from '@/@core/utils/http';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useAcademicYearStore } from '@/store/academic-year';
import LeaderSheet from './leader-sheet';

type Job = ComponentProps<typeof LeaderSheet>['job'] & {
  name: string;
  status: 'assigned' | 'submitted' | 'approved' | 'returned';
  students: ComponentProps<typeof LeaderSheet>['students'];
};
const labels = { assigned: 'รอเช็กชื่อ', returned: 'ครูขอให้แก้ไข', submitted: 'รอครูตรวจสอบ', approved: 'ครูรับรองแล้ว' };
const LeaderJob = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const scope = useAcademicYearStore((s) => s.selectedAcademicYear ?? s.activeAcademicYear);
  const query = useQuery({
    queryKey: ['attendance-tasks', 'leader', user?.username, scope],
    enabled: user?.role === 'Student',
    refetchInterval: 30000,
    gcTime: 0,
    retry: false,
    queryFn: async () => (await httpClient.get<{ job: Job | null }>(apiConfig.endpoint('/attendance/leader'))).data.job,
  });
  const job = query.data;
  if (!job || query.isError) return null;
  const editable = job.status === 'assigned' || job.status === 'returned';
  return (
    <Card sx={{ p: 4 }}>
      <Stack direction='row' sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
        <Stack sx={{ flex: 1, minWidth: 160 }}>
          <Typography variant='h6'>เช็กชื่อเข้าแถววันนี้</Typography>
          <Typography variant='body2'>{job.name}</Typography>
        </Stack>
        <StatusBadge
          tone={editable ? 'warning' : job.status === 'approved' ? 'success' : 'info'}
          label={labels[job.status]}
        />
        {editable && (
          <Button id='leader-start-button' variant='contained' onClick={() => setOpen(true)}>
            {job.status === 'returned' ? 'แก้ไขรายชื่อ' : 'เริ่มเช็กชื่อ'}
          </Button>
        )}
      </Stack>
      {open && editable && (
        <LeaderSheet key={job.id} job={job} students={job.students} room={job.name} onClose={() => setOpen(false)} />
      )}
    </Card>
  );
};
export default LeaderJob;
