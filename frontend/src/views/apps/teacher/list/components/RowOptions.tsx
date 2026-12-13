'use client';

import {
  DeleteOutline,
  DotsVertical,
  EyeOutline,
  Fingerprint,
  FormTextboxPassword,
  PencilOutline,
  TwoFactorAuthentication,
} from 'mdi-material-ui';
import { Box, IconButton, Menu, MenuItem, Tooltip, styled } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import React, { MouseEvent, ReactNode, useState } from 'react';
import Link from 'next/link';
import { Teacher, getFullName } from '../utils/teacherUtils';

interface RowOptionsProps {
  row: Teacher;
  handleDelete: (data: Teacher) => void;
  handleEdit: (data: Teacher) => void;
  handleChangePassword: (data: Teacher) => void;
  handleResetMfa?: (data: Teacher) => void;
  handleResetPasskey?: (data: Teacher) => void;
  isAdmin?: boolean;
  onMenuOpen?: () => void;
}

interface SecurityMenuItemProps {
  id: string;
  tooltipId: string;
  enabled: boolean;
  enabledTitle: string;
  disabledReason: string;
  icon: ReactNode;
  label: string;
  onSelect: () => void;
}

// ตัวเลือกที่ปิดอยู่ต้องมี tooltip อธิบายเหตุผล tooltip จึงห่อตัวข้างในของ MenuItem แทนการห่อ MenuItem ด้วย span
// เพราะ role="menu" รับได้เฉพาะ menuitem เป็นลูก
const MENU_ITEM_PADDING = '6px 16px';

const MenuItemBody = styled('span')({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  // MenuItem ตัวนอกเป็น p: 0 เพื่อให้ tooltip ครอบทั้งแถว กล่องข้างในจึงต้องวาด padding เอง ค่าต้องเท่ากับ padding เริ่มต้นของ MenuItem ไม่งั้นแถวไม่เรียงตรงกับตัวเลือกอื่น
  padding: MENU_ITEM_PADDING,
  // MenuItem ที่ disabled เป็น pointer-events: none ทั้งก้อน ต้องคืนให้ตัวข้างใน tooltip จึงยังขึ้นเมื่อชี้
  pointerEvents: 'auto',
});

const SecurityMenuItem = ({
  id,
  tooltipId,
  enabled,
  enabledTitle,
  disabledReason,
  icon,
  label,
  onSelect,
}: SecurityMenuItemProps) => (
  <MenuItem
    id={id}
    disabled={!enabled}
    onClick={onSelect}
    sx={{
      p: 0,
      '&:hover': {
        backgroundColor: (theme) => alpha(theme.palette.error.main, 0.08),
      },
    }}
  >
    {/* describeChild ให้ tooltip บรรยายตัวเลือก ไม่ใช่แทนที่ชื่อของมัน */}
    <Tooltip id={tooltipId} title={enabled ? enabledTitle : disabledReason} placement='left' describeChild>
      <MenuItemBody>
        {icon}
        {label}
      </MenuItemBody>
    </Tooltip>
    {/* screen reader อ่าน tooltip ไม่ได้ เหตุผลที่ปิดจึงเป็นส่วนหนึ่งของชื่อตัวเลือกเมื่อปิดอยู่ */}
    {!enabled && (
      <Box component='span' sx={visuallyHidden}>
        {disabledReason}
      </Box>
    )}
  </MenuItem>
);

const getRowMenuId = (rowId: string) => `teacher-row-menu-${rowId}`;

const RowOptions = ({
  row,
  handleDelete,
  handleEdit,
  handleChangePassword,
  handleResetMfa,
  handleResetPasskey,
  isAdmin,
  onMenuOpen,
}: RowOptionsProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const rowOptionsOpen = Boolean(anchorEl);

  const mfaEnabled = row.user?.authUser?.twoFactorEnabled === true;
  const passkeyCount = row.user?.authUser?._count?.passkeys ?? 0;
  const hasPasskey = passkeyCount > 0;

  const handleRowOptionsClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    onMenuOpen?.();
  };

  const handleRowOptionsClose = () => {
    setAnchorEl(null);
  };

  const handleEditRow = () => {
    handleEdit(row);
    handleRowOptionsClose();
  };

  const handleChangePasswordRow = () => {
    handleChangePassword(row);
    handleRowOptionsClose();
  };

  const handleResetMfaRow = () => {
    handleResetMfa?.(row);
    handleRowOptionsClose();
  };

  const handleResetPasskeyRow = () => {
    handleResetPasskey?.(row);
    handleRowOptionsClose();
  };

  const handleDeleteRow = () => {
    handleDelete(row);
    handleRowOptionsClose();
  };

  return (
    <>
      <IconButton
        id={`teacher-row-options-${row.id}`}
        size='small'
        onClick={handleRowOptionsClick}
        aria-label={`ตัวเลือกอื่น ๆ ของ${getFullName(row)}`}
        aria-haspopup='menu'
        aria-expanded={rowOptionsOpen}
        aria-controls={rowOptionsOpen ? getRowMenuId(row.id) : undefined}
        sx={{
          borderRadius: 2,
          color: 'primary.main',
          '&:hover': {
            backgroundColor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.16 : 0.08),
          },
        }}
      >
        <DotsVertical />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={rowOptionsOpen}
        onClose={handleRowOptionsClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          // aria-controls ของปุ่มต้องชี้ไปที่ตัวเมนู (ul) prop id ของ Menu ไปอยู่ที่ root ของ popover ไม่ใช่ตัวเมนู
          list: { id: getRowMenuId(row.id) },
          paper: {
            sx: {
              minWidth: '11rem',
              border: (theme) =>
                `1px solid ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.1)}`,
              boxShadow: (theme) =>
                `0 14px 34px ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.18 : 0.12)}`,
            },
          },
        }}
      >
        <MenuItem
          id={`teacher-change-password-${row.id}`}
          onClick={handleChangePasswordRow}
          sx={{
            '&:hover': {
              backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.08),
            },
          }}
        >
          <FormTextboxPassword fontSize='small' sx={{ mr: 2, color: 'error.main' }} />
          เปลี่ยนรหัสผ่าน
        </MenuItem>

        {isAdmin && handleResetMfa && (
          <SecurityMenuItem
            id={`teacher-reset-mfa-${row.id}`}
            tooltipId={`teacher-reset-mfa-tooltip-${row.id}`}
            enabled={mfaEnabled}
            enabledTitle='รีเซ็ตการยืนยันตัวตนสองขั้นตอน'
            disabledReason='ผู้ใช้รายนี้ยังไม่ได้เปิดใช้งาน MFA'
            icon={<TwoFactorAuthentication fontSize='small' sx={{ mr: 2, color: 'error.main' }} />}
            label='รีเซ็ต MFA'
            onSelect={handleResetMfaRow}
          />
        )}

        {isAdmin && handleResetPasskey && (
          <SecurityMenuItem
            id={`teacher-reset-passkey-${row.id}`}
            tooltipId={`teacher-reset-passkey-tooltip-${row.id}`}
            enabled={hasPasskey}
            enabledTitle='รีเซ็ต Passkey ทั้งหมด'
            disabledReason='ผู้ใช้รายนี้ยังไม่มี Passkey'
            icon={<Fingerprint fontSize='small' sx={{ mr: 2, color: 'error.main' }} />}
            label='รีเซ็ต Passkey'
            onSelect={handleResetPasskeyRow}
          />
        )}

        <MenuItem
          id={`teacher-view-${row.id}`}
          component={Link}
          href={`/apps/user/view/${row.id}`}
          onClick={handleRowOptionsClose}
          sx={{
            textDecoration: 'none',
            color: 'inherit',
            '&:hover': {
              backgroundColor: (theme) => alpha(theme.palette.info.main, 0.08),
            },
          }}
        >
          <EyeOutline fontSize='small' sx={{ mr: 2, color: 'info.main' }} />
          ดู
        </MenuItem>
        <MenuItem
          id={`teacher-edit-${row.id}`}
          onClick={handleEditRow}
          sx={{
            '&:hover': {
              backgroundColor: (theme) => alpha(theme.palette.warning.main, 0.08),
            },
          }}
        >
          <PencilOutline fontSize='small' sx={{ mr: 2, color: 'warning.main' }} />
          แก้ไข
        </MenuItem>
        <MenuItem
          id={`teacher-delete-${row.id}`}
          onClick={handleDeleteRow}
          sx={{
            '&:hover': {
              backgroundColor: (theme) => alpha(theme.palette.error.main, 0.08),
            },
          }}
        >
          <DeleteOutline fontSize='small' sx={{ mr: 2, color: 'error.main' }} />
          ลบ
        </MenuItem>
      </Menu>
    </>
  );
};

export default RowOptions;
