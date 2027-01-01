'use client';

import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import { useCallback, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { ChevronDown } from '@/@core/components/icon/lucide';
import { RowMenuCloseContext } from '@/@core/components/data-grid/row-actions';

interface ListToolsMenuProps {
  id: string;
  /** ข้อความบนปุ่ม และเป็นชื่อ accessible ของปุ่มด้วย */
  label?: string;
  /** เครื่องมือของหน้า (RowActionMenuItem) กลุ่มคั่นด้วย Divider component='li' role='presentation' */
  children: ReactNode;
}

const DEFAULT_LABEL = 'จัดการข้อมูล';
const DEFAULT_MENU_MIN_WIDTH = '11rem';

/**
 * ปุ่มเดียวของเครื่องมือทั้งหมดของหน้ารายการ อยู่ท้ายแถวตัวกรอง
 * เครื่องมือไม่เป็นปุ่มแยกหรือปุ่มไอคอนอย่างเดียวอีกต่อไป แต่ทุกตัวอยู่ในเมนูนี้พร้อมไอคอนและชื่อที่มองเห็น
 * RowActionMenuItem ปิดเมนูเองหลังเลือกผ่าน RowMenuCloseContext ส่วน Escape ปิดเมนูตามพฤติกรรมเริ่มต้นของ MUI
 */
const ListToolsMenu = ({ id, label = DEFAULT_LABEL, children }: ListToolsMenuProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isOpen = Boolean(anchorEl);
  const menuId = `${id}-menu`;

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  // ค่า context ต้องคงที่ระหว่าง render ไม่งั้นผู้บริโภคทุกตัวในเมนูรันใหม่ทุกครั้ง
  const handleClose = useCallback(() => setAnchorEl(null), []);

  return (
    <RowMenuCloseContext.Provider value={handleClose}>
      <Button
        id={id}
        variant='outlined'
        size='small'
        endIcon={<ChevronDown />}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={handleOpen}
        sx={{
          minHeight: { xs: 44, sm: 36 },
          px: 2.5,
          width: { xs: '100%', sm: 'auto' },
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        {label}
      </Button>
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
          // และ ul[role="menu"] ต้องมีชื่อ ไม่งั้น screen reader อ่านลิสต์ลอย ๆ ไม่รู้ว่าเมนูของอะไร
          list: { id: menuId, 'aria-label': label },
          paper: {
            sx: { minWidth: DEFAULT_MENU_MIN_WIDTH },
          },
        }}
      >
        {children}
      </Menu>
    </RowMenuCloseContext.Provider>
  );
};

export default ListToolsMenu;
