import Avatar from '@mui/material/Avatar';
import VisitStatusChip from './visit-status-chip';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { formatVisitDate, getNameInitials } from '@/views/apps/visit/list/visit-format';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface VisitDetailHeaderProps {
  row: TeacherVisitStudentRow | null;
  studentFullName: string;
  studentAvatar?: string;
  levelName?: string;
  programName?: string;
  classroomName?: string;
  isRecorded: boolean;
  onClose: () => void;
}

const VisitDetailHeader = ({
  row,
  studentFullName,
  studentAvatar,
  levelName,
  programName,
  classroomName,
  isRecorded,
  onClose,
}: VisitDetailHeaderProps) => (
  <AppDialogTitle
    id='visit-detail-dialog-title'
    title={studentFullName}
    media={
      <Avatar
        id='visit-detail-student-avatar'
        src={studentAvatar}
        sx={{
          width: 48,
          height: 48,
          bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.3 : 0.15),
          color: 'primary.main',
          fontSize: '1.1rem',
          flexShrink: 0,
        }}
      >
        {getNameInitials(studentFullName)}
      </Avatar>
    }
    description={
      <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 0.5 }}>
        <span>รหัสนักเรียน {row?.studentId}</span>
        <span>
          {[levelName, classroomName, programName && !classroomName?.includes(programName) ? programName : null]
            .filter(Boolean)
            .join(' ')}
        </span>
        {row?.visitDate ? <span>วันที่เยี่ยมบ้าน {formatVisitDate(row.visitDate)}</span> : null}
        {row?.visitNo ? <span>ครั้งที่ {row.visitNo}</span> : null}
        {row && !isRecorded ? <VisitStatusChip id='visit-detail-status-chip' row={row} /> : null}
      </Stack>
    }
    onClose={onClose}
    closeId='visit-detail-close-icon-button'
  />
);

export default VisitDetailHeader;
