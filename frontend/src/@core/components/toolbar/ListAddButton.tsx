import Button from '@mui/material/Button';
import type { ButtonProps } from '@mui/material/Button';
import type { ReactNode } from 'react';
import { Plus } from '@/@core/components/icon/lucide';
import { useMay, type PermissionProps } from '@/hooks/useMay';
import { toolbarButtonSx } from './list-toolbar-button';

export interface ListAddButtonProps
  extends Omit<ButtonProps, 'variant' | 'size' | 'color' | 'disableElevation' | 'id'>, PermissionProps {
  id: string;
  children: ReactNode;
}

/** ปุ่มเพิ่ม (CTA) หลักของหน้ารายการ วางใน PageHeader actions ชิดขวาบนจอกว้างและเต็มความกว้างบนมือถือ ส่ง component กับ href ได้เมื่อเป็นลิงก์ */
const ListAddButton = ({ id, permission, startIcon = <Plus />, children, ...rest }: ListAddButtonProps) =>
  useMay(permission) ? (
    <Button
      id={id}
      variant='contained'
      size='small'
      disableElevation
      startIcon={startIcon}
      sx={toolbarButtonSx}
      {...rest}
    >
      {children}
    </Button>
  ) : null;

export default ListAddButton;
