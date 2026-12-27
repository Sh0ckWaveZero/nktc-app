import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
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
    <Card sx={{ mb: 4 }}>
      <CardContent>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={3}
          sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Box>
            <Typography variant='h6'>{student.fullName}</Typography>
            <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 3 }}>
              <Typography variant='body2'>รหัสนักเรียน {student.studentId}</Typography>
              <Typography variant='body2'>{student.classroomName}</Typography>
            </Stack>
          </Box>

          <Stack direction='row' spacing={1.5}>
            {recordCount > 0 ? (
              <Button id='sdq-view-history-button' variant='text' size='small' onClick={onShowHistory}>
                ดูประวัติประเมิน {recordCount} ครั้ง
              </Button>
            ) : null}
            <Button id='sdq-back-to-list-button' variant='outlined' size='small' onClick={onBack}>
              ย้อนกลับไปหน้ารายชื่อ
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SdqStudentSummary;
