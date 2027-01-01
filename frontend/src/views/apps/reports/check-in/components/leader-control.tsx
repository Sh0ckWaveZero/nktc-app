import { useState, type ComponentProps } from 'react';
import { Alert, Autocomplete, Button, Skeleton, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import httpClient from '@/@core/utils/http';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useAcademicYearStore } from '@/store/academic-year';
import AttendanceTaskDialog from './attendance-task-dialog';
import LeaderSheet from './leader-sheet';

type Student = ComponentProps<typeof LeaderSheet>['students'][number];
interface RoomData {
  students: Student[];
  task: (ComponentProps<typeof LeaderSheet>['job'] & { status: string; studentId: string }) | null;
}
interface Props {
  classroomId: string;
  day: string;
  name: string;
  status?: string;
  today: string;
}
const path = apiConfig.endpoint('/attendance/leader');
const studentName = (s: Student) =>
  [s.user?.account?.firstName, s.user?.account?.lastName, s.studentId && '@' + s.studentId].filter(Boolean).join(' ') ||
  s.id;
interface SelectionProps {
  isLoading: boolean;
  isError: boolean;
  task: RoomData['task'] | undefined;
  students: Student[];
  selected: Student | null;
  setSelected: (student: Student | null) => void;
}
const LeaderSelection = ({ isLoading, isError, task, students, selected, setSelected }: SelectionProps) => {
  if (isLoading) return <Skeleton role='status' aria-label='โหลดรายชื่อนักเรียน' height={80} />;
  if (isError) return <Alert severity='error'>เปิดรายชื่อไม่ได้</Alert>;
  if (task) {
    const leader = students.find((s) => s.id === task.studentId);
    return <Typography>ผู้รับงาน {leader ? studentName(leader) : 'ย้ายออกจากห้องแล้ว'}</Typography>;
  }
  return (
    <Autocomplete
      id='leader-student-select'
      options={students}
      value={selected}
      getOptionLabel={studentName}
      onChange={(_, s) => setSelected(s)}
      noOptionsText='ไม่พบนักเรียนที่มีบัญชีพร้อมใช้'
      renderInput={(params) => <TextField {...params} label='ค้นหาชื่อหรือรหัสนักเรียน' />}
    />
  );
};
const LeaderControl = ({ classroomId, day, today, name, status }: Props) => {
  const { user } = useAuth();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Student | null>(null);
  const year = useAcademicYearStore((s) => s.selectedAcademicYear ?? s.activeAcademicYear);
  const query = useQuery({
    queryKey: ['attendance-tasks', 'leader-room', user?.username, year, classroomId, day, status],
    enabled: open,
    gcTime: 0,
    queryFn: async () => (await httpClient.get<RoomData>(path + '/room', { params: { classroomId, day } })).data,
  });
  const task = query.data?.task;
  const students = query.data?.students ?? [];
  const close = () => {
    setOpen(false);
    setSelected(null);
  };
  const save = useMutation({
    mutationFn: async () => {
      if (task) await httpClient.post(path + '/close', { id: task.id, action: 'cancelled' });
      else await httpClient.post(path + '/assign', { day, classroomId, studentId: selected?.id });
    },
    onSuccess: () => {
      toast.success(task ? 'ถอนงานแล้ว' : 'มอบหมายให้หัวหน้าห้องแล้ว');
      close();
    },
    onError: () => toast.error('บันทึกไม่สำเร็จ กรุณาตรวจสอบวันที่และผู้รับงาน'),
    onSettled: () => client.invalidateQueries({ queryKey: ['attendance-tasks'] }),
  });
  return (
    <>
      <Button
        id={'leader-control-button-' + classroomId}
        variant={status === 'submitted' ? 'contained' : 'outlined'}
        onClick={() => setOpen(true)}
      >
        {status === 'submitted' ? 'ตรวจและรับรอง' : status ? 'ดูงานหัวหน้าห้อง' : 'ให้หัวหน้าห้องเช็ก'}
      </Button>
      {open &&
        (task?.status === 'submitted' ? (
          <LeaderSheet
            key={task.id}
            job={task}
            canReturn={task.day === today}
            students={students}
            room={name}
            classroomId={classroomId}
            onClose={close}
          />
        ) : (
          <AttendanceTaskDialog
            title={task ? 'งานหัวหน้าห้อง' : 'มอบหมายให้หัวหน้าห้อง'}
            room={name}
            day={day}
            onClose={close}
            disabled={save.isPending || query.isError || (!task && !selected)}
            busy={save.isPending}
            onConfirm={() => save.mutate()}
            confirmLabel={task ? 'ถอนงาน' : 'มอบหมาย'}
          >
            <LeaderSelection
              isLoading={query.isLoading}
              isError={query.isError}
              task={task}
              students={students}
              selected={selected}
              setSelected={setSelected}
            />
            <Typography variant='body2'>นักเรียนเปิดงานจากหน้าแรกในวันที่ได้รับมอบหมาย ผลจะเข้าสถิติเมื่อครูรับรองเท่านั้น</Typography>
          </AttendanceTaskDialog>
        ))}
    </>
  );
};
export default LeaderControl;
