'use client';

import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined';
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined';
import PersonOffOutlined from '@mui/icons-material/PersonOffOutlined';
import WorkOutlineOutlined from '@mui/icons-material/WorkOutlineOutlined';
import { Box, Card, CardContent, Stack, Typography } from '@mui/material';

import RenderAvatar from '@/@core/components/avatar';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

import StudentStatusButton, { type CheckInStatus, type StatusOption } from './StudentStatusButton';

const STATUS_OPTIONS: StatusOption[] = [
  { value: 'present', label: 'มาเรียน', color: 'success', icon: HowToRegOutlined },
  { value: 'absent', label: 'ขาดเรียน', color: 'error', icon: PersonOffOutlined },
  { value: 'late', label: 'มาสาย', color: 'warning', icon: AccessTimeOutlined },
  { value: 'leave', label: 'ลา', color: 'info', icon: EventNoteOutlined },
  { value: 'internship', label: 'ฝึกงาน', color: 'secondary', icon: WorkOutlineOutlined },
];

interface StudentCardProps {
  student: any;
  isPresentCheck: any[];
  isAbsentCheck: any[];
  isLateCheck: any[];
  isLeaveCheck: any[];
  isInternshipCheck: any[];
  hasSavedCheckIn: boolean;
  previewStatus?: string;
  onCheckboxChange: (studentId: string, status: string) => void;
}

const StudentCard = ({
  student,
  isPresentCheck,
  isAbsentCheck,
  isLateCheck,
  isLeaveCheck,
  isInternshipCheck,
  hasSavedCheckIn,
  previewStatus,
  onCheckboxChange,
}: StudentCardProps) => {
  const isTransitioning = previewStatus !== undefined;
  const checkedIds: Record<CheckInStatus, string[]> = {
    present: isPresentCheck,
    absent: isAbsentCheck,
    late: isLateCheck,
    leave: isLeaveCheck,
    internship: isInternshipCheck,
  };
  const selectedStatus =
    previewStatus ?? STATUS_OPTIONS.find(({ value }) => checkedIds[value].includes(student.id))?.value;

  return (
    <Card
      id={`checkin-student-card-${student.id}`}
      sx={{
        border: 0,
        borderRadius: SHAPE_TOKENS.surface,
        backgroundColor: 'transparent',
        boxShadow: 'none',
      }}
    >
      <CardContent
        sx={{
          p: 2,
          '&.MuiCardContent-root': {
            pb: 2,
          },
        }}
      >
        <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
          <RenderAvatar row={student} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              id={`checkin-student-name-${student.id}`}
              variant='subtitle1'
              sx={{ fontWeight: 600, lineHeight: 1.35 }}
            >
              {student.title + '' + student.firstName + ' ' + student.lastName}
            </Typography>
            <Typography
              id={`checkin-student-id-${student.id}`}
              variant='body2'
              sx={{
                color: 'text.secondary',
              }}
            >
              @{student.studentId}
            </Typography>
          </Box>
        </Stack>

        <Box
          role='group'
          aria-label={`เลือกสถานะเช็คชื่อของ ${student.firstName} ${student.lastName}`}
          aria-busy={isTransitioning}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 1,
            pointerEvents: isTransitioning ? 'none' : 'auto',
          }}
        >
          {STATUS_OPTIONS.map((option) => (
            <StudentStatusButton
              key={option.value}
              studentId={student.id}
              option={option}
              isSelected={selectedStatus === option.value}
              isTransitioning={isTransitioning}
              disabled={hasSavedCheckIn}
              onChange={onCheckboxChange}
            />
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default StudentCard;
