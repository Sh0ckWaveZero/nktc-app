import Button from '@mui/material/Button';
import type { ButtonProps } from '@mui/material/Button';
import type { ReactNode } from 'react';
import { Plus } from '@/@core/components/icon/lucide';
import { toolbarButtonSx } from './list-toolbar-button';

export interface ListAddButtonProps extends Omit<ButtonProps, 'variant' | 'size' | 'color' | 'disableElevation' | 'id'> {
  id: string;
  children: ReactNode;
}

/** ปุ่มเพิ่ม (CTA) หลักของหน้ารายการ วางใน PageHeader actions ชิดขวาบนจอกว้างและเต็มความกว้างบนมือถือ ส่ง component กับ href ได้เมื่อเป็นลิงก์ */
const ListAddButton = ({ id, startIcon = <Plus />, children, ...rest }: ListAddButtonProps) => (
  <Button id={id} variant='contained' size='small' disableElevation startIcon={startIcon} sx={toolbarButtonSx} {...rest}>
    {children}
  </Button>
);

export default ListAddButton;
