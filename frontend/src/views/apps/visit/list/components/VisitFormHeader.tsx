import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { formatThaiDate, getNameInitials } from '@/views/apps/visit/list/visit-format';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface VisitFormHeaderProps {
  row: TeacherVisitStudentRow | null;
  visitDate: Date;
  isSaving: boolean;
  onClose: () => void;
}

const VisitFormHeader = ({ row, visitDate, isSaving, onClose }: VisitFormHeaderProps) => (
  <AppDialogTitle
    id='visit-record-dialog-title'
    media={
      <Avatar sx={{ width: 48, height: 48, bgcolor: 'action.hover', color: 'primary.main' }}>
        {getNameInitials(row?.fullName ?? '')}
      </Avatar>
    }
    title={row?.visitId ? 'แก้ไขบันทึกเยี่ยมบ้าน' : 'บันทึกเยี่ยมบ้าน'}
    description={
      <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 3, rowGap: 0.5 }}>
        <Box component='span' sx={{ color: 'text.primary' }}>
          {row?.fullName}
        </Box>
        <span>รหัสนักเรียน {row?.studentId}</span>
        {row?.classroomName ? <span>{row.classroomName}</span> : null}
        {visitDate ? <span>วันที่เยี่ยมบ้าน {formatThaiDate(visitDate)}</span> : null}
      </Stack>
    }
    onClose={onClose}
    closeId='visit-record-close-icon-button'
    isCloseDisabled={isSaving}
  />
);

export default VisitFormHeader;
