import { useState, type ComponentProps } from 'react';
import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import httpClient from '@/@core/utils/http';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { queryKeys } from '@/libs/react-query/queryKeys';
import AttendanceRoster from './attendance-roster';
import AttendanceTaskDialog from './attendance-task-dialog';

const statuses = { present: 'มา', absent: 'ขาด', late: 'สาย', leave: 'ลา', internship: 'ฝึกงาน' };
interface Props {
  job: { id: string; day: string; feedback?: string | null; marks: Record<string, string> };
  room: string;
  students: ComponentProps<typeof AttendanceRoster>['students'];
  classroomId?: string;
  canReturn?: boolean;
  onClose: () => void;
}
const sheetLabels = (teacher: boolean, returning: boolean) => ({
  title: returning ? 'ส่งกลับให้แก้ไข' : teacher ? 'ตรวจผลจากหัวหน้าห้อง' : 'เช็กชื่อในฐานะหัวหน้าห้อง',
  saveLabel: teacher ? 'รับรองและบันทึก' : 'ส่งให้ครูตรวจสอบ',
});
const LeaderSheet = ({ job, room, students, classroomId, canReturn = false, onClose }: Props) => {
  const { user } = useAuth();
  const client = useQueryClient();
  const [marks, setMarks] = useState(job.marks);
  const [returning, setReturning] = useState(false);
  const [feedback, setFeedback] = useState('');
  const teacher = Boolean(classroomId);
  // เรียงจากผลที่ส่งมาครั้งเดียว เพื่อไม่ให้แถวขยับขณะครูแก้สถานะ
  const ordered = teacher
    ? [...students].sort((a, b) => Number(job.marks[a.id] === 'present') - Number(job.marks[b.id] === 'present'))
    : students;
  const remaining = students.filter((s) => !marks[s.id]);
  const submit = useMutation({
    mutationFn: async () => {
      if (returning)
        return httpClient.post(apiConfig.endpoint('/attendance/leader/close'), {
          id: job.id,
          action: 'returned',
          feedback: feedback.trim(),
        });
      const entries = students.map((s) => [s.id, marks[s.id]]);
      if (!teacher)
        return httpClient.post(apiConfig.endpoint('/attendance/leader/submit'), {
          id: job.id,
          marks: Object.fromEntries(entries),
        });
      const groups = Object.fromEntries(
        Object.keys(statuses).map((status) => [
          status,
          students.filter((s) => marks[s.id] === status).map((s) => s.id),
        ]),
      );
      return httpClient.post(apiConfig.endpoint('/reportCheckIn'), {
        ...groups,
        leaderSubmissionId: job.id,
        teacherId: user?.teacher?.id,
        classroomId,
        checkInDate: job.day,
      });
    },
    onSuccess: () => {
      toast.success(returning ? 'ส่งกลับให้แก้ไขแล้ว' : teacher ? 'รับรองผลเช็กชื่อแล้ว' : 'ส่งให้ครูตรวจสอบแล้ว');
      onClose();
    },
    onError: () => toast.error('ส่งไม่สำเร็จ กรุณาตรวจสอบสถานะงานแล้วลองอีกครั้ง'),
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['attendance-tasks'] }),
        client.invalidateQueries({ queryKey: queryKeys.checkIn.all }),
      ]);
    },
  });
  const hasMissingMarks = !students.length || remaining.length > 0;
  const { saveLabel, title } = sheetLabels(teacher, returning);
  const pendingLabel = remaining.length ? 'เหลืออีก ' + remaining.length + ' คน' : saveLabel;
  const confirmLabel = returning ? 'ส่งกลับ' : pendingLabel;
  return (
    <AttendanceTaskDialog
      title={title}
      room={room}
      day={job.day}
      busy={submit.isPending}
      disabled={submit.isPending || (returning ? !feedback.trim() : hasMissingMarks)}
      roster={!returning}
      confirmLabel={confirmLabel}
      onClose={returning ? () => setReturning(false) : onClose}
      onConfirm={() => submit.mutate()}
    >
      {returning ? (
        <TextField
          id='leader-feedback-input'
          label='สิ่งที่ต้องแก้ไข'
          required
          multiline
          minRows={2}
          value={feedback}
          slotProps={{ htmlInput: { maxLength: 300 } }}
          onChange={(e) => setFeedback(e.target.value)}
        />
      ) : (
        <>
          {job.feedback && <Alert severity='warning'>ครูขอให้แก้ไข {job.feedback}</Alert>}
          <Stack direction='row' sx={{ alignItems: 'center', gap: 2 }}>
            <Typography variant='body2' sx={{ flex: 1 }}>
              {teacher ? 'คนที่ไม่ได้มาอยู่ด้านบน แก้สถานะได้ก่อนรับรอง' : 'กดมาครบทุกคน แล้วแตะเปลี่ยนเฉพาะคนที่ไม่มา'}
            </Typography>
            {canReturn && (
              <Button id='leader-return-button' onClick={() => setReturning(true)}>
                ส่งกลับให้แก้ไข
              </Button>
            )}
          </Stack>
          <AttendanceRoster students={ordered} marks={marks} onChange={setMarks} review={!teacher} />
        </>
      )}
    </AttendanceTaskDialog>
  );
};
export default LeaderSheet;
