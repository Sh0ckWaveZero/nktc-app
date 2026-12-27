'use client';

import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Link from 'next/link';
import { RowActionMenuItem, RowActionsMenu } from '@/@core/components/data-grid/row-actions';
import {
  DeleteOutline,
  Fingerprint,
  RiArrowUpLine,
  RiGraduationCapLine,
  TwoFactorAuthentication,
} from '@/@core/components/icon/lucide';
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

// ปุ่มของแถวสูง 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย — ขนาดจัดด้วย CSS จึงใช้ size='small' เดียว
const rowButtonSx = { height: { xs: 44, sm: 36 }, minWidth: { xs: 64, sm: 56 } } as const;
const rowMenuButtonSx = { height: { xs: 44, sm: 36 }, width: { xs: 44, sm: 36 } } as const;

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
  const fullName =
    `${row?.user?.account?.title ?? ''}${row?.user?.account?.firstName ?? ''} ${row?.user?.account?.lastName ?? ''}`.trim();

  return (
    <Stack
      id={`student-actions-${row?.id}`}
      direction='row'
      spacing={1}
      sx={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}
    >
      <Button
        id={`view-student-${row?.id}`}
        component={Link}
        href={`/apps/student/view/${row?.id}`}
        variant='outlined'
        color='primary'
        size='small'
        onClick={(event) => event.stopPropagation()}
        sx={rowButtonSx}
      >
        ดู
      </Button>
      <Button
        id={`edit-student-${row?.id}`}
        component={Link}
        href={`/apps/student/edit/${row?.id}?classroom=${currentClassroomId}`}
        variant='text'
        size='small'
        onClick={(event) => event.stopPropagation()}
        sx={rowButtonSx}
      >
        แก้ไข
      </Button>
      <RowActionsMenu
        rowId={row?.id ?? ''}
        label={fullName}
        buttonId={`student-row-options-${row?.id}`}
        menuId={`student-row-menu-${row?.id}`}
        stopPropagation
        buttonSx={rowMenuButtonSx}
      >
        {/* ทุกตัวเลือกเป็น RowActionMenuItem ซึ่งปิดเมนูเอง จึงไม่ต้องใช้ close ที่ส่งเข้ามา */}
        {() => (
          <>
            <RowActionMenuItem
              id={`promote-student-${row?.id}`}
              enabled={!isGraduated}
              disabledReason='นักเรียนจบการศึกษาแล้ว'
              icon={<RiArrowUpLine fontSize='small' sx={{ mr: 2 }} />}
              label='เลื่อนชั้น'
              onSelect={() => onPromote(row)}
            />
            <RowActionMenuItem
              id={`graduate-student-${row?.id}`}
              enabled={!isGraduated}
              disabledReason='จบการศึกษาแล้ว'
              icon={<RiGraduationCapLine fontSize='small' sx={{ mr: 2 }} />}
              label='จบการศึกษา'
              onSelect={() => onGraduate(row)}
            />
            {isAdmin && (
              <>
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
              </>
            )}
            <Divider component='li' role='presentation' sx={{ my: 1 }} />
            <RowActionMenuItem
              id={`delete-student-${row?.id}`}
              icon={<DeleteOutline fontSize='small' sx={{ mr: 2 }} />}
              label='ลบข้อมูล'
              onSelect={() => onDelete(row)}
              destructive
            />
          </>
        )}
      </RowActionsMenu>
    </Stack>
  );
};

export default StudentRowActions;
