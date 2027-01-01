'use client';

import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import { visuallyHidden } from '@mui/utils';
import { styled } from '@mui/material/styles';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useContext } from 'react';
import { useMay, type PermissionProps } from '@/hooks/useMay';
import RowMenuCloseContext from './RowMenuCloseContext';

interface RowActionMenuItemProps extends PermissionProps {
  id: string;
  /** id ของ tooltip เมื่อต้องการคุมเอง ถ้าไม่ส่งจะสร้างจาก id ของตัวเลือก */
  tooltipId?: string;
  enabled?: boolean;
  /** คำอธิบายที่ขึ้นเป็น tooltip เมื่อตัวเลือกใช้งานได้ มีผลเฉพาะเมื่อ enabled (ตัวเลือกที่ปิดอยู่ขึ้น disabledReason แทน) เว้นไว้เมื่อไม่ต้องมี tooltip */
  enabledTitle?: string;
  /** เหตุผลที่ปิดอยู่ แสดงด้วย tooltip และให้ screen reader อ่านผ่าน visually hidden จำเป็นเฉพาะตัวเลือกที่ปิดได้ */
  disabledReason?: string;
  icon: ReactNode;
  label: string;
  /** ตัวเลือกที่พาไปหน้าอื่น เป็นลิงก์จริงจึงเปิดในแท็บใหม่ได้ */
  href?: string;
  onSelect?: () => void;
  /** ตัวเลือกลบทำลาย เช่น ลบข้อมูล เน้นด้วยสี error */
  destructive?: boolean;
}

// ตัวเลือกที่ปิดอยู่ต้องมี tooltip อธิบายเหตุผล tooltip จึงห่อตัวข้างในของ MenuItem แทนการห่อ MenuItem ด้วย span
// เพราะ role="menu" รับได้เฉพาะ menuitem เป็นลูก
const MENU_ITEM_PADDING = '6px 16px';

const MenuItemBody = styled('span', { shouldForwardProp: (prop) => prop !== '$destructive' })<{
  $destructive?: boolean;
}>(({ theme, $destructive }) => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  // MenuItem ตัวนอกเป็น p: 0 เพื่อให้ tooltip ครอบทั้งแถว กล่องข้างในจึงต้องวาด padding เอง ค่าต้องเท่ากับ padding เริ่มต้นของ MenuItem ไม่งั้นแถวไม่เรียงตรงกับตัวเลือกอื่น
  padding: MENU_ITEM_PADDING,
  // MenuItem ที่ disabled เป็น pointer-events: none ทั้งก้อน ต้องคืนให้ตัวข้างใน tooltip จึงยังขึ้นเมื่อชี้
  pointerEvents: 'auto',
  ...($destructive ? { color: theme.palette.error.main } : {}),
}));

/** ตัวเลือกหนึ่งอันของเมนูแถว มีไอคอน + คำ ของที่ปิดอยู่มี tooltip บอกเหตุผลและให้ screen reader อ่านเหตุผลได้ */
const RowActionMenuItem = ({
  permission,
  id,
  tooltipId,
  enabled = true,
  enabledTitle,
  disabledReason,
  icon,
  label,
  href,
  onSelect,
  destructive = false,
}: RowActionMenuItemProps) => {
  const allowed = useMay(permission);
  const closeMenu = useContext(RowMenuCloseContext);

  // ไม่มี Provider แปลว่าใช้นอก RowActionsMenu ซึ่งเมนูจะไม่ปิดหลังเลือก ใน development ให้ล้มดัง ๆ แทนการเงียบ
  if (process.env.NODE_ENV !== 'production' && !closeMenu) {
    throw new Error('RowActionMenuItem ต้องใช้ภายใน RowActionsMenu เท่านั้น เพราะต้องรู้วิธีปิดเมนูหลังเลือก');
  }

  if (!allowed) return null;

  const tooltipTitle = enabled ? enabledTitle : disabledReason;
  const body = (
    <MenuItemBody $destructive={destructive}>
      {icon}
      {label}
    </MenuItemBody>
  );

  return (
    <MenuItem
      id={id}
      disabled={!enabled}
      onClick={() => {
        onSelect?.();
        closeMenu?.();
      }}
      sx={{ p: 0 }}
      {...(href ? { component: Link, href } : {})}
    >
      {/* describeChild ให้ tooltip บรรยายตัวเลือก ไม่ใช่แทนที่ชื่อของมัน */}
      {tooltipTitle ? (
        <Tooltip id={tooltipId ?? `${id}-tooltip`} title={tooltipTitle} placement='left' describeChild>
          {body}
        </Tooltip>
      ) : (
        body
      )}
      {/* screen reader อ่าน tooltip ไม่ได้ เหตุผลที่ปิดจึงเป็นส่วนหนึ่งของชื่อตัวเลือกเมื่อปิดอยู่ */}
      {!enabled && disabledReason && (
        <Box component='span' sx={visuallyHidden}>
          {disabledReason}
        </Box>
      )}
    </MenuItem>
  );
};

export default RowActionMenuItem;
