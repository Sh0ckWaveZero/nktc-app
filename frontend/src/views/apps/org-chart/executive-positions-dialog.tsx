'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Trash2 } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import {
  useUpdateExecutivePosition,
  type ExecutivePosition,
  type OrgChartExecutive,
} from '@/hooks/queries/useDepartments';

interface TeacherCandidateRow {
  id: string;
  user?: {
    role?: string;
    username?: string;
    account?: { firstName?: string | null; lastName?: string | null } | null;
  } | null;
}

const DIVISION_SUGGESTIONS = [
  'ฝ่ายวิชาการ',
  'ฝ่ายแผนงานและความร่วมมือ',
  'ฝ่ายบริหารทรัพยากร',
  'ฝ่ายพัฒนากิจการนักเรียนนักศึกษา',
] as const;

interface ExecutivePositionsDialogProps {
  open: boolean;
  executives: OrgChartExecutive[];
  onClose: () => void;
}

const ExecutivePositionRow = ({
  person,
  disabled,
  onClear,
}: {
  person: OrgChartExecutive;
  disabled: boolean;
  onClear: (teacherId: string) => void;
}) => (
  <Stack
    direction='row'
    spacing={2}
    sx={(theme) => ({
      alignItems: 'center',
      justifyContent: 'space-between',
      px: 3,
      py: 2,
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: SHAPE_TOKENS.surface,
    })}
  >
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='body2' noWrap sx={{ fontWeight: FONT_WEIGHTS.medium }}>
        {person.name}
      </Typography>
      <Typography variant='caption' color='text.secondary' noWrap>
        {person.adminPosition === 'director'
          ? 'ผู้อำนวยการวิทยาลัย'
          : `รองผู้อำนวยการ${person.adminDivision ? ` ${person.adminDivision}` : ''}`}
      </Typography>
    </Box>
    <IconButton
      size='small'
      aria-label={`นำ ${person.name} ออกจากฝ่ายบริหาร`}
      disabled={disabled}
      onClick={() => onClear(person.teacherId)}
    >
      <Trash2 size={16} />
    </IconButton>
  </Stack>
);

const ExecutivePositionsDialog = ({ open, executives, onClose }: ExecutivePositionsDialogProps) => {
  const [teacherId, setTeacherId] = useState('');
  const [position, setPosition] = useState<ExecutivePosition>('deputy_director');
  const [division, setDivision] = useState('');
  const updatePosition = useUpdateExecutivePosition();

  const { data: candidates = [] } = useQuery({
    queryKey: ['teachers', 'executive-candidates'] as const,
    queryFn: async ({ signal }) => {
      const { data } = await httpClient.get<TeacherCandidateRow[] | { data?: TeacherCandidateRow[] }>(
        `${authConfig.teacherEndpoint}`,
        { params: { skip: 0, take: 200 }, signal },
      );
      const rows = Array.isArray(data) ? data : data.data ?? [];
      return rows
        .filter((teacher) => teacher.user?.role !== 'Admin')
        .map((teacher) => ({
          id: teacher.id,
          label:
            [teacher.user?.account?.firstName, teacher.user?.account?.lastName].filter(Boolean).join(' ') ||
            teacher.user?.username ||
            teacher.id,
        }));
    },
    enabled: open,
    staleTime: 60 * 1000,
  });

  const handleAssign = async () => {
    if (!teacherId) return;
    try {
      await updatePosition.mutateAsync({
        teacherId,
        adminPosition: position,
        adminDivision: position === 'deputy_director' ? division.trim() || null : null,
      });
      toast.success('บันทึกตำแหน่งบริหารเรียบร้อยแล้ว');
      setTeacherId('');
      setDivision('');
    } catch {
      toast.error('บันทึกตำแหน่งบริหารไม่สำเร็จ');
    }
  };

  const handleClear = async (targetTeacherId: string) => {
    try {
      await updatePosition.mutateAsync({
        teacherId: targetTeacherId,
        adminPosition: null,
        adminDivision: null,
      });
      toast.success('นำออกจากฝ่ายบริหารเรียบร้อยแล้ว');
    } catch {
      toast.error('ปรับตำแหน่งบริหารไม่สำเร็จ');
    }
  };

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth='sm'
      onClose={updatePosition.isPending ? undefined : ignoreBackdropClose(onClose)}
      aria-labelledby='executive-positions-title'
    >
      <AppDialogTitle
        id='executive-positions-title'
        title='กำหนดฝ่ายบริหาร'
        description='ระบุผู้อำนวยการ รองผู้อำนวยการ และฝ่ายที่รับผิดชอบ (ไม่แสดงบัญชีผู้ดูแลระบบ)'
        onClose={onClose}
        closeId='executive-positions-close-btn'
        isCloseDisabled={updatePosition.isPending}
      />
      <DialogContent sx={{ borderTop: 1, borderColor: 'divider', py: 4 }}>
        <Stack spacing={4}>
          <Stack spacing={2}>
            <Typography variant='subtitle2' sx={{ fontWeight: FONT_WEIGHTS.semibold }}>
              รายชื่อปัจจุบัน
            </Typography>
            {executives.length === 0 ? (
              <Typography variant='body2' color='text.secondary'>
                ยังไม่ได้กำหนดตำแหน่งบริหาร
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {executives.map((person) => (
                  <ExecutivePositionRow
                    key={person.teacherId}
                    person={person}
                    disabled={updatePosition.isPending}
                    onClear={(id) => void handleClear(id)}
                  />
                ))}
              </Stack>
            )}
          </Stack>

          <Stack spacing={2.5} sx={(theme) => ({ pt: 3, borderTop: `1px solid ${theme.palette.divider}` })}>
            <Typography variant='subtitle2' sx={{ fontWeight: FONT_WEIGHTS.semibold }}>
              เพิ่มหรือปรับตำแหน่ง
            </Typography>
            <AppTextField
              id='executive-teacher-select'
              select
              size='small'
              label='บุคลากร'
              value={teacherId}
              disabled={updatePosition.isPending}
              slotProps={{ select: { displayEmpty: true } }}
              onChange={(event) => setTeacherId(event.target.value)}
            >
              <MenuItem value=''>เลือกบุคลากร</MenuItem>
              {candidates.map((candidate) => (
                <MenuItem key={candidate.id} value={candidate.id}>
                  {candidate.label}
                </MenuItem>
              ))}
            </AppTextField>

            <AppTextField
              id='executive-position-select'
              select
              size='small'
              label='ตำแหน่งบริหาร'
              value={position}
              disabled={updatePosition.isPending}
              onChange={(event) => setPosition(event.target.value as ExecutivePosition)}
            >
              <MenuItem value='director'>ผู้อำนวยการวิทยาลัย</MenuItem>
              <MenuItem value='deputy_director'>รองผู้อำนวยการ</MenuItem>
            </AppTextField>

            {position === 'deputy_director' && (
              <AppTextField
                id='executive-division-select'
                select
                size='small'
                label='ฝ่ายที่รับผิดชอบ'
                value={division}
                disabled={updatePosition.isPending}
                slotProps={{ select: { displayEmpty: true } }}
                onChange={(event) => setDivision(event.target.value)}
              >
                <MenuItem value=''>ยังไม่ระบุฝ่าย</MenuItem>
                {DIVISION_SUGGESTIONS.map((name) => (
                  <MenuItem key={name} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </AppTextField>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                id='executive-position-save-btn'
                variant='contained'
                disabled={!teacherId || updatePosition.isPending}
                loading={updatePosition.isPending}
                onClick={() => void handleAssign()}
              >
                บันทึกตำแหน่ง
              </Button>
            </Box>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ borderTop: 1, borderColor: 'divider', px: 5, py: 3 }}>
        <Button id='executive-positions-done-btn' variant='outlined' color='inherit' onClick={onClose}>
          ปิด
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExecutivePositionsDialog;
