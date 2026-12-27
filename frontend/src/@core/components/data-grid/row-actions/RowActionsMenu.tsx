'use client';

import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import type { SxProps, Theme } from '@mui/material/styles';
import type { MouseEvent, ReactNode } from 'react';
import { useCallback, useState } from 'react';
import { DotsVertical } from '@/@core/components/icon/lucide';
import RowMenuCloseContext from './RowMenuCloseContext';

interface RowActionsMenuProps {
  rowId: string;
  /** ชื่อเต็มของเจ้าของแถว ใช้เป็นชื่อ accessible ของปุ่ม */
  label: string;
  /** id ของปุ่ม ⋮ และตัวเมนู (ul) — ให้ผู้เรียกคุมได้เพื่อคง id เดิมของแต่ละหน้า */
  buttonId?: string;
  menuId?: string;
  /** กันคลิกทะลุไปแถวของตารางที่มีการจับคลิกแถว เช่น การเลือกแถวใน grid */
  stopPropagation?: boolean;
  buttonSx?: SxProps<Theme>;
  onOpen?: () => void;
  /** ตัวเลือกในเมนูเป็น render function รับ close ไปเรียกเองเมื่อตัวเลือกธรรมดา (MenuItem) ทำงานเสร็จ ส่วน RowActionMenuItem ปิดเมนูเองผ่าน context */
  children: (close: () => void) => ReactNode;
}

const getRowActionsMenuId = (rowId: string) => `row-actions-menu-${rowId}`;

/**
 * ปุ่ม ⋮ ของแถว + เมนูตัวเลือก ใช้ร่วมกันทุกหน้ารายชื่อ ตัวเลือกข้างในใช้ RowActionMenuItem หรือ MenuItem ก็ได้
 * RowActionMenuItem ปิดเมนูเอง ส่วน MenuItem ธรรมดาต้องเรียก close ที่ส่งเข้ามาใน children function เอง
 */
const RowActionsMenu = ({
  rowId,
  label,
  buttonId,
  menuId,
  stopPropagation = false,
  buttonSx,
  onOpen,
  children,
}: RowActionsMenuProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isOpen = Boolean(anchorEl);
  const resolvedButtonId = buttonId ?? `row-options-${rowId}`;
  const resolvedMenuId = menuId ?? getRowActionsMenuId(rowId);

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    if (stopPropagation) event.stopPropagation();
    setAnchorEl(event.currentTarget);
    onOpen?.();
  };

  // ค่า context ต้องคงที่ระหว่าง render ไม่งั้นผู้บริโภคทุกตัวในเมนูรันใหม่ทุกครั้ง
  const handleClose = useCallback(() => setAnchorEl(null), []);

  return (
    <RowMenuCloseContext.Provider value={handleClose}>
      <IconButton
        id={resolvedButtonId}
        size='small'
        aria-label={`ตัวเลือกอื่น ๆ ของ${label}`}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        aria-controls={isOpen ? resolvedMenuId : undefined}
        onClick={handleOpen}
        sx={buttonSx}
      >
        <DotsVertical />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={isOpen}
        onClose={handleClose}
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
          list: { id: resolvedMenuId },
          paper: {
            sx: { minWidth: '11rem' },
          },
        }}
      >
        {children(handleClose)}
      </Menu>
    </RowMenuCloseContext.Provider>
  );
};

export default RowActionsMenu;
