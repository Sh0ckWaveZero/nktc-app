'use client';

import { useStudentProfileHref } from '@/hooks/use-student-profile-href';
import Can from '@/layouts/components/acl/Can';
import Divider from '@mui/material/Divider';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import {
  DeleteOutline,
  EyeOutline,
  Fingerprint,
  PencilOutline,
  RiArrowUpLine,
  RiGraduationCapLine,
  TwoFactorAuthentication,
} from '@/@core/components/icon/lucide';
import { isGraduated as hasGraduated } from '@/views/apps/student/utils/student-education-status';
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
  currentClassroomId: string | null;
}

const StudentRowActions = ({
  row,
  currentClassroomId,
  onResetMfa,
  onResetPasskey,
  onPromote,
  onGraduate,
  onDelete,
}: StudentRowActionsProps) => {
  const profileHref = useStudentProfileHref(row?.id);
  const isGraduated = hasGraduated(row);
  const fullName =
    `${row?.user?.account?.title ?? ''}${row?.user?.account?.firstName ?? ''} ${row?.user?.account?.lastName ?? ''}`.trim();

  return (
    <RowActionsMenu
      rowId={row?.id ?? ''}
      label={fullName}
      buttonId={`student-row-options-${row?.id}`}
      menuId={`student-row-menu-${row?.id}`}
    >
      <RowActionMenuItem
        id={`view-student-${row?.id}`}
        icon={<EyeOutline fontSize='small' sx={{ mr: 2 }} />}
        label='ดูข้อมูล'
        href={profileHref}
      />
      <RowActionMenuItem
        permission='students.update'
        id={`edit-student-${row?.id}`}
        icon={<PencilOutline fontSize='small' sx={{ mr: 2 }} />}
        label='แก้ไข'
        href={`/apps/student/edit/${row?.id}?classroom=${currentClassroomId}`}
      />
      <Can permission={{ anyOf: ['classrooms.update', 'students.update'] }}>
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
      </Can>
      <RowActionMenuItem
        permission='classrooms.update'
        id={`promote-student-${row?.id}`}
        enabled={!isGraduated}
        disabledReason='นักเรียนจบการศึกษาแล้ว'
        icon={<RiArrowUpLine fontSize='small' sx={{ mr: 2 }} />}
        label='เลื่อนชั้น'
        onSelect={() => onPromote(row)}
      />
      <RowActionMenuItem
        permission='students.update'
        id={`graduate-student-${row?.id}`}
        enabled={!isGraduated}
        disabledReason='จบการศึกษาแล้ว'
        icon={<RiGraduationCapLine fontSize='small' sx={{ mr: 2 }} />}
        label='จบการศึกษา'
        onSelect={() => onGraduate(row)}
      />
      <Can permission='accounts.update'>
        {/* เส้นแบ่งต้องเป็น li ที่ไม่มีบทบาท ไม่งั้น ul[role="menu"] จะมี hr เป็นลูก ธีมให้ margin 16px จึงลดเหลือ 4px ให้พอดีเมนู */}
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
        <RowActionMenuItem
          id={`student-reset-mfa-${row?.id}`}
          enabled={row?.user?.authUser?.twoFactorEnabled === true}
          disabledReason='ผู้ใช้ยังไม่ได้เปิด MFA'
          icon={<TwoFactorAuthentication fontSize='small' sx={{ mr: 2 }} />}
          label='รีเซ็ต MFA'
          onSelect={() => onResetMfa(row)}
        />
        <RowActionMenuItem
          id={`student-reset-passkey-${row?.id}`}
          enabled={(row?.user?.authUser?._count?.passkeys ?? 0) > 0}
          disabledReason='ผู้ใช้ยังไม่มี Passkey'
          icon={<Fingerprint fontSize='small' sx={{ mr: 2 }} />}
          label='รีเซ็ต Passkey'
          onSelect={() => onResetPasskey(row)}
        />
      </Can>
      <Can permission='students.delete'>
        <Divider component='li' role='presentation' sx={{ my: 1 }} />
        <RowActionMenuItem
          id={`delete-student-${row?.id}`}
          icon={<DeleteOutline fontSize='small' sx={{ mr: 2 }} />}
          label='ลบข้อมูล'
          onSelect={() => onDelete(row)}
          destructive
        />
      </Can>
    </RowActionsMenu>
  );
};

export default StudentRowActions;
