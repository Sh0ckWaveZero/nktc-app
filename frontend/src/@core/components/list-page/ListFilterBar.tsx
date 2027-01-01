'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, type ReactNode } from 'react';
import { TYPE_SCALE } from '@/@core/theme/tokens';

interface ListFilterBarProps {
  id: string;
  /** ListSearchField และ FacetFilter */
  children: ReactNode;
  /** ส่งมาเฉพาะตอนที่กรองอยู่ ปุ่มรีเซ็ตจึงแสดงเมื่อมีอะไรให้ล้าง */
  onReset?: () => void;
  /** ปุ่มเครื่องมือของหน้า ชิดขวา */
  tools?: ReactNode;
}

/** แถวค้นหาและกรองที่วางเหนือตาราง นอกการ์ด */
const ListFilterBar = ({ id, children, onReset, tools }: ListFilterBarProps) => {
  const barRef = useRef<HTMLDivElement>(null);

  const reset = () => {
    onReset?.();
    // ปุ่มรีเซ็ตหายไปหลังกด จึงย้ายโฟกัสมาที่แถวนี้ไม่ให้หลุดไปที่ body
    barRef.current?.focus();
  };

  return (
    <Box
      ref={barRef}
      id={id}
      tabIndex={-1}
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 3, outline: 'none' }}
    >
      {children}
      {onReset && (
        <Button
          id={`${id}-reset`}
          color='inherit'
          onClick={reset}
          sx={{ minHeight: { xs: 44, sm: 36 }, px: 2.5, fontSize: TYPE_SCALE.label.size }}
        >
          รีเซ็ต
        </Button>
      )}
      {tools && <Box sx={{ ml: { xs: 0, sm: 'auto' }, width: { xs: '100%', sm: 'auto' } }}>{tools}</Box>}
    </Box>
  );
};

export default ListFilterBar;
