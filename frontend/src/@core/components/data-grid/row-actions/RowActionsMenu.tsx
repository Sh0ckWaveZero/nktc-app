'use client';

import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuList from '@mui/material/MenuList';
import type { MouseEvent, ReactNode } from 'react';
import { useCallback, useContext, useState } from 'react';
import { DotsHorizontal } from '@/@core/components/icon/lucide';
import RowActionsInlineContext from './RowActionsInlineContext';
import RowMenuCloseContext from './RowMenuCloseContext';

interface RowActionsMenuProps {
  rowId: string;
  /** ชื่อเต็มของเจ้าของแถว ใช้เป็นชื่อ accessible ของปุ่มและเมนู */
  label: string;
  /** id ของปุ่ม ••• และตัวเมนู (ul) ให้ผู้เรียกคุมได้เพื่อคง id เดิมของแต่ละหน้า */
  buttonId?: string;
  menuId?: string;
  onOpen?: () => void;
  /** RowActionMenuItem และ Divider ตัวเลือกปิดเมนูเองผ่าน context */
  children: ReactNode;
}

const noop = () => {};

// เมนูเป็น portal แต่ event ของ React ยังไหลขึ้นไปหาแถวของตาราง ต้องกันไว้ไม่ให้การเลือกในเมนูไปติ๊กเลือกแถว
const stopRowClick = (event: MouseEvent) => event.stopPropagation();

/** ปุ่ม ••• ของแถว + เมนูที่รวมทุกอย่างที่ทำกับแถวนั้นได้ ใช้เหมือนกันทุกตาราง */
const RowActionsMenu = ({ rowId, label, buttonId, menuId, onOpen, children }: RowActionsMenuProps) => {
  const isInline = useContext(RowActionsInlineContext);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isOpen = Boolean(anchorEl);
  const resolvedMenuId = menuId ?? `row-actions-menu-${rowId}`;
  const accessibleName = `ตัวเลือกของ${label}`;

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    onOpen?.();
  };

  // ค่า context ต้องคงที่ระหว่าง render ไม่งั้นผู้บริโภคทุกตัวในเมนูรันใหม่ทุกครั้ง
  const handleClose = useCallback(() => setAnchorEl(null), []);

  if (isInline) {
    return (
      <RowMenuCloseContext.Provider value={noop}>
        <MenuList
          id={resolvedMenuId}
          aria-label={accessibleName}
          disablePadding
          sx={{ width: '100%', '& .MuiMenuItem-root': { minHeight: 44 } }}
        >
          {children}
        </MenuList>
      </RowMenuCloseContext.Provider>
    );
  }

  return (
    <RowMenuCloseContext.Provider value={handleClose}>
      <IconButton
        id={buttonId ?? `row-options-${rowId}`}
        size='small'
        aria-label={accessibleName}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        aria-controls={isOpen ? resolvedMenuId : undefined}
        onClick={handleOpen}
        // 44px บนมือถือ 36px บนจอใหญ่ตามแนวผู้ใช้สูงวัย
        sx={{ height: { xs: 44, sm: 36 }, width: { xs: 44, sm: 36 } }}
      >
        <DotsHorizontal />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={isOpen}
        onClose={handleClose}
        onClick={stopRowClick}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          // aria-controls ของปุ่มต้องชี้ไปที่ตัวเมนู (ul) prop id ของ Menu ไปอยู่ที่ root ของ popover ไม่ใช่ตัวเมนู
          list: { id: resolvedMenuId, 'aria-label': accessibleName },
          paper: { sx: { minWidth: '11rem' } },
        }}
      >
        {children}
      </Menu>
    </RowMenuCloseContext.Provider>
  );
};

export default RowActionsMenu;
