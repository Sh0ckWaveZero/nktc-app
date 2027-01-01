'use client';

import { useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  Checkbox,
  Divider,
  FormControlLabel,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { toast } from 'react-toastify';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import httpClient from '@/@core/utils/http';
import LeaderControl from './leader-control';
import AttendanceRoster from './attendance-roster';
import AttendanceTaskDialog from './attendance-task-dialog';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';
import { useAcademicYearStore } from '@/store/academic-year';
import { queryKeys } from '@/libs/react-query/queryKeys';

interface Teacher {
  id: string;
  name: string;
}
interface Assignment {
  author?: string;
  id: string;
  teacherId: string;
  status: string;
  reason: string;
  closedReason?: string;
}
interface Room extends Teacher {
  leader?: string;
  manager: boolean;
  advisor: boolean;
  advisors: string[];
  mine: boolean;
  conflict: boolean;
  assignment?: Assignment;
  last?: Assignment;
  report?: { teacherId: string; recordedAs: string; createdAt: string };
}
interface Tasks {
  rooms: Room[];
  teachers: Teacher[];
  today: string;
  grants: string[];
  emergency: boolean;
  holiday: boolean;
  history: {
    id: string;
    action: string;
    reason: string;
    actor: string;
    recipient?: string;
    reference: string;
    classroomId: string;
  }[];
}
interface Student {
  id: string;
  studentId: string | null;
  user: { account: { firstName: string; lastName: string; avatar: object | null } | null } | null;
}
interface Preview {
  day: string;
  status: 'available' | 'assigned' | 'done' | 'holiday';
}
interface Props {
  home?: boolean;
  /** Shown when there is no task; without it the home page hides the card. */
  empty?: ReactNode;
  admin?: boolean;
}
const statuses = { present: 'มา', absent: 'ขาด', late: 'สาย', leave: 'ลา', internship: 'ฝึกงาน' };
const labels: Record<string, string> = {
  leaderAssigned: 'มอบหมายหัวหน้าห้อง',
  leaderSubmitted: 'ส่งให้ครูตรวจ',
  leaderApproved: 'ครูรับรองแล้ว',
  leaderReturned: 'ส่งกลับให้แก้ไข',
  leaderCancelled: 'ถอนงานหัวหน้าห้อง',
  assign: 'มอบหมาย',
  replace: 'เปลี่ยนผู้รับ',
  returned: 'ส่งคืน',
  revoked: 'ถอนงาน',
  advisor: 'ครูที่ปรึกษา',
  delegate: 'เช็กชื่อแทน',
  emergency: 'ฉุกเฉิน',
  grant: 'แต่งตั้ง',
  remove: 'ถอนสิทธิ์',
  available: 'มอบได้',
  assigned: 'มีผู้รับแล้ว',
  done: 'เช็กชื่อแล้ว',
  holiday: 'วันหยุด',
};
const endpoint = apiConfig.endpoint('/attendance');
const thaiDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' });
const time = new Intl.DateTimeFormat('th-TH', { timeZone: 'Asia/Bangkok', timeStyle: 'short' });
const taskKey = ['attendance-tasks'] as const;

interface Validation {
  busy: boolean;
  mode: string | null;
  room?: Room;
  teacher: Teacher | null;
  reason: string;
  dates: string[];
  preview: { isError: boolean };
  roster: { isError: boolean; data?: Student[] };
  data?: Tasks;
  marks: Record<string, string>;
}
function validateTask({ busy, mode, room, teacher, reason, dates, preview, roster, data, marks }: Validation) {
  const needsReason = mode !== 'history' && mode !== 'grant' && !(mode === 'record' && room?.mine);
  const invalid =
    busy ||
    (needsReason && !reason.trim()) ||
    ((mode === 'assign' || mode === 'grant') && !teacher) ||
    (mode === 'assign' && (!dates.length || preview.isError)) ||
    (mode === 'record' &&
      (!room ||
        room.report ||
        !(room.mine || data?.emergency) ||
        roster.isError ||
        !roster.data?.length ||
        roster.data.some((s) => !marks[s.id])));
  return { needsReason, invalid };
}
const useTaskBoard = (admin: boolean) => {
  const { user } = useAuth();
  const actor = user?.teacher?.id;
  const client = useQueryClient();
  const year = useAcademicYearStore((s) => s.selectedAcademicYear ?? s.activeAcademicYear);
  const [day, setDay] = useState(() => thaiDay.format(new Date()));
  const [end, setEnd] = useState(day);
  const [roomId, setRoomId] = useState('');
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [reason, setReason] = useState('');
  const [ignored, setIgnored] = useState<string[]>([]);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<'assign' | 'returned' | 'revoked' | 'record' | 'grant' | 'history' | null>(null);
  const key = [...taskKey, user?.username, year, day];
  const tasks = useQuery({
    queryKey: key,
    enabled: Boolean(day && (actor || admin)),
    refetchInterval: 60000,
    queryFn: async () => (await httpClient.get<Tasks>(endpoint + '/tasks', { params: { day } })).data,
  });
  const data = tasks.data;
  const room = data?.rooms.find((r) => r.id === roomId);
  const name = (id: string) => data?.teachers.find((t) => t.id === id)?.name || id;
  const preview = useQuery({
    queryKey: [...key, 'preview', roomId, end],
    enabled: mode === 'assign' && Boolean(room && end) && !room?.assignment,
    queryFn: async () =>
      (await httpClient.get<Preview[]>(endpoint + '/preview', { params: { classroomId: roomId, start: day, end } }))
        .data,
  });
  const roster = useQuery({
    queryKey: [...key, 'roster', roomId, room?.assignment?.id],
    gcTime: 0,
    retry: false,
    enabled: mode === 'record' && Boolean(room && !room.report && (room.mine || data?.emergency)),
    queryFn: async () =>
      (await httpClient.get<Student[]>(endpoint + '/roster', { params: { classroomId: roomId, day } })).data,
  });
  const close = () => {
    setMode(null);
    setRoomId('');
    setTeacher(null);
    setReason('');
    setMarks({});
    setIgnored([]);
    setEnd(day);
  };
  const ignoredDays = new Set(ignored);
  const dates = room?.assignment
    ? [day]
    : (preview.data || []).filter((p) => p.status === 'available' && !ignoredDays.has(p.day)).map((p) => p.day);
  const granted = teacher && data?.grants.includes(teacher.id);
  const submit = useMutation({
    mutationFn: async () => {
      if (mode === 'grant') return httpClient.post(endpoint + '/grant', { teacherId: teacher?.id, enabled: !granted });
      if (mode === 'assign')
        return httpClient.post(endpoint + '/assign', {
          classroomId: roomId,
          teacherId: teacher?.id,
          dates,
          reason,
          replaceId: room?.assignment?.id,
        });
      if (mode === 'record') {
        const groups = Object.fromEntries(
          Object.keys(statuses).map((status) => [
            status,
            roster.data?.filter((s) => marks[s.id] === status).map((s) => s.id),
          ]),
        );
        return httpClient.post(apiConfig.endpoint('/reportCheckIn'), {
          ...groups,
          teacherId: actor,
          classroomId: roomId,
          checkInDate: day,
          emergencyReason: room?.mine ? undefined : reason,
        });
      }
      return httpClient.post(endpoint + '/close', { id: room?.assignment?.id, action: mode, reason });
    },
    onSuccess: () => {
      toast.success('บันทึกเรียบร้อยแล้ว');
      close();
    },
    onError: () => {
      toast.error('บันทึกไม่สำเร็จ กรุณาตรวจสอบสิทธิ์และสถานะห้องอีกครั้ง');
      close();
    },
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: taskKey }),
        client.invalidateQueries({ queryKey: queryKeys.checkIn.all }),
      ]);
    },
  });
  const busy = submit.isPending;
  const { needsReason, invalid } = validateTask({
    busy,
    mode,
    room,
    teacher,
    reason,
    dates,
    preview,
    roster,
    data,
    marks,
  });
  return {
    data,
    actor,
    tasks,
    day,
    setDay,
    setEnd,
    room,
    mode,
    setMode,
    setRoomId,
    name,
    teacher,
    setTeacher,
    reason,
    setReason,
    marks,
    setMarks,
    preview,
    roster,
    end,
    ignored,
    setIgnored,
    dates,
    granted,
    submit,
    close,
    busy,
    needsReason,
    invalid,
  };
};
interface BoardProps {
  board: ReturnType<typeof useTaskBoard>;
}
interface RoomStatusProps {
  r: Room;
  today: string;
  day: string;
}
const RoomStatus = ({ r, day, today }: RoomStatusProps) => {
  if (r.leader === 'submitted') return <StatusBadge compact tone='info' label='รอครูตรวจ' />;
  if (r.leader) {
    const label = r.leader === 'returned' ? 'รอแก้ไข' : 'รอหัวหน้าห้อง';
    return <StatusBadge compact tone='warning' label={day < today ? 'หมดอายุ' : label} />;
  }
  if (r.conflict) return <StatusBadge compact tone='error' label='ตรวจสอบผลซ้ำ' />;
  if (r.report) return <StatusBadge compact tone='success' label='เช็กชื่อแล้ว' />;
  if (!r.assignment) return <StatusBadge compact tone='warning' label='ยังไม่เช็กชื่อ' />;
  return <StatusBadge compact tone='warning' label={day < today ? 'หมดอายุ' : 'มอบหมายแล้ว'} />;
};
const RoomSummary = ({ board, r }: BoardProps & { r: Room }) => {
  const { name, day, data } = board;
  return (
    <>
      <Box sx={{ flex: 1, minWidth: 140 }}>
        <Typography>{r.name}</Typography>
        {r.report && (
          <Typography variant='body2'>
            {name(r.report.teacherId)} {labels[r.report.recordedAs]} {time.format(new Date(r.report.createdAt))}
          </Typography>
        )}
        {r.assignment && (
          <Typography variant='body2'>
            {r.mine ? 'รับมอบหมายจาก ' + (r.assignment.author || 'ครูที่ปรึกษา') : 'ผู้รับงาน ' + name(r.assignment.teacherId)}{' '}
            {r.assignment.reason}
          </Typography>
        )}
        {!r.assignment && !r.report && r.last && (
          <Typography variant='body2'>
            {labels[r.last.status]} {r.last.closedReason}
          </Typography>
        )}
      </Box>
      <RoomStatus r={r} today={data!.today} day={day} />
    </>
  );
};
const TaskHistory = ({ board }: BoardProps) => {
  const { mode, data, name } = board;
  return (
    <>
      {mode === 'history' &&
        (!data?.history.length ? (
          <Typography>ไม่มีประวัติ</Typography>
        ) : (
          data.history.map((h) => (
            <Box key={h.id}>
              <Typography>
                {labels[h.action]} {data.rooms.find((r) => r.id === h.classroomId)?.name} {h.reason}
              </Typography>
              <Typography variant='caption'>
                ผู้ดำเนินการ {h.actor} {h.recipient && 'ผู้รับ ' + name(h.recipient)}
              </Typography>
            </Box>
          ))
        ))}
    </>
  );
};
const DatePreview = ({ board }: BoardProps) => {
  const { mode, room, end, setEnd, preview, ignored, setIgnored, dates } = board;
  const selectedDays = new Set(dates);
  return (
    <>
      {mode === 'assign' && !room?.assignment && (
        <>
          <TextField
            id='attendance-end-date-input'
            type='date'
            label='ถึงวันที่'
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            helperText='เลือกได้ครั้งละไม่เกิน 31 วัน'
          />
          {preview.isError && <Alert severity='warning'>กรุณาตรวจสอบช่วงวันที่</Alert>}
          {preview.isLoading && <Skeleton role='status' aria-label='ตรวจวันเรียน' />}
          {preview.data?.map((p) => (
            <FormControlLabel
              key={p.day}
              control={
                <Checkbox
                  id={'attendance-day-' + p.day}
                  disabled={p.status !== 'available'}
                  checked={selectedDays.has(p.day)}
                  onChange={(_, on) => setIgnored(on ? ignored.filter((d) => d !== p.day) : [...ignored, p.day])}
                />
              }
              label={formatThaiFullDate(new Date(p.day + 'T12:00:00')) + ' ' + labels[p.status]}
            />
          ))}
        </>
      )}
    </>
  );
};
const RosterForm = ({ board }: BoardProps) => {
  const { mode, roster, room, data, marks, setMarks } = board;
  return (
    <>
      {mode === 'record' && (
        <>
          {roster.isLoading && <Skeleton variant='rounded' height={120} role='status' aria-label='โหลดรายชื่อนักเรียน' />}
          {roster.isError || room?.report || !(room?.mine || data?.emergency) ? (
            <Alert severity='warning'>ไม่มีสิทธิ์หรือมีการบันทึกแล้ว</Alert>
          ) : (
            <AttendanceRoster students={roster.data ?? []} marks={marks} onChange={setMarks} />
          )}
        </>
      )}
    </>
  );
};
function roomActions(r: Room, day: string, data: Tasks) {
  return {
    canManage: r.manager && day >= data.today && !r.report && !data.holiday && !r.leader,
    canReturn: r.mine && day >= data.today,
    canRecord: !r.leader && !r.report && day === data.today && (r.mine || (data.emergency && !r.advisor)),
  };
}
const RoomRow = ({ board, r }: BoardProps & { r: Room }) => {
  const { data, day, setRoomId, setMode } = board;
  if (!data) return null;
  const { canManage, canReturn, canRecord } = roomActions(r, day, data);
  return (
    <Stack key={r.id} direction='row' sx={{ gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
      <RoomSummary board={board} r={r} />
      {r.advisor && !r.assignment && (r.leader || canManage) && (
        <LeaderControl key={day} classroomId={r.id} name={r.name} day={day} today={data.today} status={r.leader} />
      )}
      {canManage && (
        <Button
          id={'attendance-assign-button-' + r.id}
          onClick={() => {
            setRoomId(r.id);
            setMode('assign');
          }}
        >
          {r.assignment ? 'เปลี่ยนผู้รับ' : 'มอบหมาย'}
        </Button>
      )}
      {canManage && r.assignment && (
        <Button
          id={'attendance-revoke-button-' + r.id}
          color='error'
          onClick={() => {
            setRoomId(r.id);
            setMode('revoked');
          }}
        >
          ถอนงาน
        </Button>
      )}
      {canReturn && (
        <Button
          id={'attendance-return-button-' + r.id}
          onClick={() => {
            setRoomId(r.id);
            setMode('returned');
          }}
        >
          ส่งคืนงาน
        </Button>
      )}
      {canRecord && (
        <Button
          id={'attendance-record-button-' + r.id}
          variant='contained'
          onClick={() => {
            setRoomId(r.id);
            setMode('record');
          }}
        >
          {r.mine ? 'เช็กชื่อแทน' : 'เช็กชื่อฉุกเฉิน'}
        </Button>
      )}
    </Stack>
  );
};
const dialogTitles = {
  history: 'ประวัติการดำเนินการ',
  grant: 'สิทธิ์เช็กชื่อฉุกเฉินทุกห้อง',
  record: 'บันทึกเช็กชื่อแทน',
  assign: 'มอบหมายเช็กชื่อแทน',
  returned: 'ส่งคืนงาน',
  revoked: 'ถอนการมอบหมาย',
};
const actionLabel = (mode: BoardProps['board']['mode'], granted: boolean): string | undefined => {
  if (mode === 'history') return undefined;
  if (mode === 'grant') return granted ? 'ถอนสิทธิ์' : 'แต่งตั้ง';
  return mode === 'record' ? 'บันทึกเช็กชื่อ' : 'ยืนยัน';
};

const TaskDialog = ({ board }: BoardProps) => {
  const {
    data,
    actor,
    day,
    room,
    mode,
    name,
    teacher,
    setTeacher,
    reason,
    setReason,
    granted,
    submit,
    close,
    busy,
    needsReason,
    invalid,
  } = board;
  const advisors = new Set(room?.advisors);
  return (
    <AttendanceTaskDialog
      title={mode ? dialogTitles[mode] : ''}
      roster={mode === 'record'}
      day={day}
      room={room?.name}
      busy={busy}
      disabled={Boolean(invalid)}
      onClose={close}
      onConfirm={() => submit.mutate()}
      confirmLabel={actionLabel(mode, Boolean(granted))}
    >
      <TaskHistory board={board} />
      {(mode === 'assign' || mode === 'grant') && (
        <Autocomplete
          id='attendance-teacher-select'
          options={
            data?.teachers.filter(
              (t) => t.id !== actor && !advisors.has(t.id) && t.id !== room?.assignment?.teacherId,
            ) || []
          }
          value={teacher}
          getOptionLabel={(t) => t.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          onChange={(_, t) => setTeacher(t)}
          renderInput={(params) => <TextField {...params} label='เลือกครู' />}
        />
      )}
      {mode === 'grant' && <Typography>ผู้ได้รับสิทธิ์ {data?.grants.map(name).join(', ') || 'ยังไม่มี'}</Typography>}
      <DatePreview board={board} />
      {needsReason && (
        <TextField
          id='attendance-reason-input'
          required
          label='เหตุผล'
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 300 } }}
          helperText='ไม่ต้องระบุรายละเอียดสุขภาพ'
        />
      )}
      <RosterForm board={board} />
    </AttendanceTaskDialog>
  );
};
const TaskToolbar = ({ board, home, admin }: BoardProps & Pick<Props, 'home' | 'admin'>) => {
  const { day, setDay, setEnd, setMode } = board;
  return (
    <Stack direction='row' sx={{ alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      <Typography variant='h6' sx={{ flex: 1 }}>
        {home ? 'งานเช็กชื่อวันนี้' : 'การเช็กชื่อแทน'}
      </Typography>
      {!home && (
        <TextField
          id='attendance-day-input'
          size='small'
          type='date'
          label='วันที่เช็กชื่อ'
          value={day}
          onChange={(e) => {
            setDay(e.target.value);
            setEnd(e.target.value);
          }}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      )}
      {admin && (
        <Button id='attendance-grant-button' onClick={() => setMode('grant')}>
          จัดการสิทธิ์ฉุกเฉิน
        </Button>
      )}
      {!home && (
        <Button id='attendance-history-button' onClick={() => setMode('history')}>
          ประวัติ
        </Button>
      )}
    </Stack>
  );
};
const AttendanceTasks = ({ home = false, admin = false, empty }: Props) => {
  const board = useTaskBoard(admin);
  const { data, actor, tasks } = board;
  const rooms = data?.rooms ?? [];
  const myJobs = rooms.filter((r) => (r.mine || (r.advisor && r.leader === 'submitted')) && !r.report);
  if (home && !myJobs.length && !empty) return null;
  if (!(admin || actor)) return null;
  const visible = home ? myJobs : rooms;
  return (
    <Card sx={{ p: 3 }}>
      <Stack spacing={2}>
        <TaskToolbar board={board} home={home} admin={admin} />
        {tasks.isLoading && <Skeleton variant='rounded' height={64} role='status' aria-label='โหลดงานเช็กชื่อ' />}
        {tasks.isError && <Alert severity='warning'>เปิดงานเช็กชื่อแทนไม่ได้ กรุณาตรวจสอบปีการศึกษาและสิทธิ์</Alert>}
        {data && !visible.length && (empty ?? <Typography variant='body2'>ไม่มีงานเช็กชื่อแทนสำหรับวันที่เลือก</Typography>)}
        <Stack divider={<Divider />} spacing={2} sx={{ maxHeight: '40vh', overflowY: 'auto' }}>
          {visible.map((r) => (
            <RoomRow key={r.id} r={r} board={board} />
          ))}
        </Stack>
      </Stack>
      <TaskDialog board={board} />
    </Card>
  );
};
export default AttendanceTasks;
