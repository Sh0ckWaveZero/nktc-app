import Avatar from '@mui/material/Avatar';
import { getNameInitials } from '@/views/apps/visit/list/visit-format';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { getSdqRecords } from '@/views/apps/visit/sdq/sdq-records';

interface SdqStudentSummaryProps {
  student: TeacherVisitStudentRow;
  onShowHistory: () => void;
  onBack: () => void;
}

const SdqStudentSummary = ({ student, onShowHistory, onBack }: SdqStudentSummaryProps) => {
  const recordCount = getSdqRecords(student).length;

  return (
    <Box sx={{ mb: 4, pb: 4, borderBottom: 1, borderColor: 'divider' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={3}
        sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Stack direction='row' spacing={3} sx={{ alignItems: 'center' }}>
          <Avatar sx={{ bgcolor: 'action.selected', color: 'primary.main', width: 44, height: 44 }}>
            {getNameInitials(student.fullName)}
          </Avatar>
          <Box>
            <Typography variant='h6'>{student.fullName}</Typography>
            <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 3 }}>
              <Typography variant='body2'>รหัสนักเรียน {student.studentId}</Typography>
              <Typography variant='body2'>{student.classroomName}</Typography>
            </Stack>
          </Box>
        </Stack>

        <Stack direction='row' useFlexGap sx={{ gap: 1, flexWrap: 'wrap' }}>
          {recordCount > 0 ? (
            <Button id='sdq-view-history-button' variant='text' size='small' onClick={onShowHistory}>
              ดูประวัติประเมิน {recordCount} ครั้ง
            </Button>
          ) : null}
          <Button id='sdq-back-to-list-button' variant='outlined' size='small' onClick={onBack}>
            กลับหน้ารายชื่อ
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default SdqStudentSummary;
