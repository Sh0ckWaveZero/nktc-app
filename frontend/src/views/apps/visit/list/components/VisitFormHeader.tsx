import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { formatThaiDate } from '@/views/apps/visit/list/visit-format';
import { Close } from '@/@core/components/icon/lucide';

interface VisitFormHeaderProps {
  row: TeacherVisitStudentRow | null;
  visitDate: Date;
  isSaving: boolean;
  onClose: () => void;
}

const VisitFormHeader = ({ row, visitDate, isSaving, onClose }: VisitFormHeaderProps) => (
  <Box
    id='visit-record-header'
    sx={{
      px: { xs: 2.5, sm: 3.5 },
      pt: { xs: 2.5, sm: 3 },
      pb: 2.5,
    }}
  >
    <Stack direction='row' sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography id='visit-record-dialog-title' variant='h6'>
          {row?.visitId ? 'แก้ไขบันทึกเยี่ยมบ้าน' : 'บันทึกเยี่ยมบ้าน'}
        </Typography>
        <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 3, rowGap: 0.5, mt: 0.5 }}>
          <Typography variant='body2' sx={{ color: 'text.primary' }}>
            {row?.fullName}
          </Typography>
          <Typography variant='body2'>รหัสนักเรียน {row?.studentId}</Typography>
          {row?.classroomName ? <Typography variant='body2'>{row.classroomName}</Typography> : null}
          {visitDate ? <Typography variant='body2'>วันที่เยี่ยมบ้าน {formatThaiDate(visitDate)}</Typography> : null}
        </Stack>
      </Box>
      <IconButton
        id='visit-record-close-icon-button'
        size='small'
        onClick={onClose}
        disabled={isSaving}
        aria-label='ปิด'
        sx={{ flexShrink: 0 }}
      >
        <Close fontSize='small' />
      </IconButton>
    </Stack>
  </Box>
);

export default VisitFormHeader;
