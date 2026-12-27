import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { AccountEditOutline } from 'mdi-material-ui';
import { RiArrowUpLine, RiGraduationCapLine, RiUserSearchLine, RiUserUnfollowLine } from 'react-icons/ri';

import Icon from '@/@core/components/icon';
import type { StudentListRow } from '@/views/apps/student/list/types';

export interface StudentRowActionHandlers {
  onResetMfa: (student: StudentListRow) => void;
  onResetPasskey: (student: StudentListRow) => void;
  onPromote: (student: StudentListRow) => void;
  onGraduate: (student: StudentListRow) => void;
  onDelete: (student: StudentListRow) => void;
}

interface StudentRowActionsProps extends StudentRowActionHandlers {
  row: StudentListRow;
  isAdmin: boolean;
  currentClassroomId: string | null;
}

const StudentRowActions = ({
  row,
  isAdmin,
  currentClassroomId,
  onResetMfa,
  onResetPasskey,
  onPromote,
  onGraduate,
  onDelete,
}: StudentRowActionsProps) => {
  const isGraduated = row.studentStatus === 'graduated' || row.isGraduation === true;

  return (
    <Stack
      id={`student-actions-${row?.id}`}
      direction='row'
      sx={{ alignItems: 'center', justifyContent: 'center', gap: 0.75, width: '100%' }}
    >
      {isAdmin && (
        <Tooltip title={row?.user?.authUser?.twoFactorEnabled ? 'รีเซ็ต MFA' : 'ผู้ใช้ยังไม่ได้เปิด MFA'}>
          <span style={{ display: 'inline-flex' }}>
            <IconButton
              id={`student-reset-mfa-${row?.id}`}
              disabled={row?.user?.authUser?.twoFactorEnabled !== true}
              size='small'
              onClick={(e) => {
                e.stopPropagation();
                onResetMfa(row);
              }}
            >
              <Icon icon='mdi:two-factor-authentication' fontSize='1rem' />
            </IconButton>
          </span>
        </Tooltip>
      )}
      {isAdmin && (
        <Tooltip title={(row?.user?.authUser?._count?.passkeys ?? 0) > 0 ? 'รีเซ็ต Passkey' : 'ผู้ใช้ยังไม่มี Passkey'}>
          <span style={{ display: 'inline-flex' }}>
            <IconButton
              id={`student-reset-passkey-${row?.id}`}
              disabled={(row?.user?.authUser?._count?.passkeys ?? 0) === 0}
              size='small'
              onClick={(e) => {
                e.stopPropagation();
                onResetPasskey(row);
              }}
            >
              <Icon icon='mdi:fingerprint' fontSize='1rem' />
            </IconButton>
          </span>
        </Tooltip>
      )}
      <Tooltip title='ดูรายละเอียด'>
        <IconButton id={`view-student-${row?.id}`} href={`/apps/student/view/${row?.id}`} size='small'>
          <RiUserSearchLine fontSize='1rem' />
        </IconButton>
      </Tooltip>
      <Tooltip title='แก้ไข'>
        <IconButton
          id={`edit-student-${row?.id}`}
          href={`/apps/student/edit/${row?.id}?classroom=${currentClassroomId}`}
          size='small'
        >
          <AccountEditOutline fontSize='small' />
        </IconButton>
      </Tooltip>
      <Tooltip title='เลื่อนชั้น'>
        <IconButton
          id={`promote-student-${row?.id}`}
          disabled={isGraduated}
          size='small'
          onClick={(e) => {
            e.stopPropagation();
            onPromote(row);
          }}
        >
          <RiArrowUpLine fontSize='1rem' />
        </IconButton>
      </Tooltip>
      <Tooltip title={isGraduated ? 'จบแล้ว' : 'จบการศึกษา'}>
        <IconButton
          id={`graduate-student-${row?.id}`}
          disabled={isGraduated}
          size='small'
          onClick={(e) => {
            e.stopPropagation();
            onGraduate(row);
          }}
        >
          <RiGraduationCapLine fontSize='1rem' />
        </IconButton>
      </Tooltip>
      <Tooltip title='ลบข้อมูล'>
        <IconButton
          id={`delete-student-${row?.id}`}
          size='small'
          color='error'
          onClick={(e) => {
            e.stopPropagation();
            onDelete(row);
          }}
        >
          <RiUserUnfollowLine fontSize='1rem' />
        </IconButton>
      </Tooltip>
    </Stack>
  );
};

export default StudentRowActions;
