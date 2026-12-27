import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import Close from 'mdi-material-ui/Close';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { formatVisitDate, getNameInitials } from '@/views/apps/visit/list/visit-format';

interface VisitDetailHeaderProps {
  row: TeacherVisitStudentRow | null;
  studentFullName: string;
  studentAvatar?: string;
  classroomName?: string;
  isRecorded: boolean;
  onClose: () => void;
}

const VisitDetailHeader = ({
  row,
  studentFullName,
  studentAvatar,
  classroomName,
  isRecorded,
  onClose,
}: VisitDetailHeaderProps) => (
  <Box
    id='visit-detail-header'
    sx={{
      px: { xs: 2.5, sm: 3.5 },
      pt: { xs: 2.5, sm: 3 },
      pb: 2.5,
    }}
  >
    <Stack direction='row' sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, minWidth: 0, flex: 1 }}
      >
        <Avatar
          id='visit-detail-student-avatar'
          src={studentAvatar}
          sx={{
            width: { xs: 52, sm: 64 },
            height: { xs: 52, sm: 64 },
            bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.3 : 0.15),
            color: 'primary.main',
            fontSize: { xs: '1.1rem', sm: '1.3rem' },
            flexShrink: 0,
          }}
        >
          {getNameInitials(studentFullName)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography id='visit-detail-dialog-title' variant='h6'>
            {studentFullName}
          </Typography>
          <Stack
            direction='row'
            useFlexGap
            sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 0.5, mt: 0.5 }}
          >
            <Typography variant='body2'>รหัสนักเรียน {row?.studentId}</Typography>
            <Typography variant='body2'>{classroomName}</Typography>
            {row?.visitDate ? (
              <Typography variant='body2'>วันที่เยี่ยมบ้าน {formatVisitDate(row.visitDate)}</Typography>
            ) : null}
            {row?.visitNo ? <Typography variant='body2'>ครั้งที่ {row.visitNo}</Typography> : null}
            {isRecorded ? null : (
              <Chip
                id='visit-detail-status-chip'
                size='small'
                color='warning'
                label='รอบันทึก'
                sx={{ color: 'common.black' }}
              />
            )}
          </Stack>
        </Box>
      </Stack>
      <IconButton
        id='visit-detail-close-icon-button'
        size='small'
        onClick={onClose}
        aria-label='ปิด'
        sx={{ flexShrink: 0 }}
      >
        <Close fontSize='small' />
      </IconButton>
    </Stack>
  </Box>
);

export default VisitDetailHeader;
