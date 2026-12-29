import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Close } from '@/@core/components/icon/lucide';

export interface AppDialogTitleProps {
  /** ถ้าไม่ส่ง จะใช้ id ที่ Dialog สร้างให้ ซึ่งผูกกับ aria-labelledby แล้ว */
  id?: string;
  title: ReactNode;
  /** ข้อความอธิบายสั้น ๆ ใต้หัวข้อ */
  description?: ReactNode;
  descriptionId?: string;
  /** รูปหรือไอคอนหน้าหัวข้อ เช่น รูปนักเรียน */
  media?: ReactNode;
  /** ไม่ส่งแปลว่าไม่มีปุ่มปิดที่มุม */
  onClose?: () => void;
  closeId?: string;
  isCloseDisabled?: boolean;
}

/** หัวของ dialog ทุกอัน: หัวข้อชิดซ้าย คำอธิบายสีเทาใต้หัวข้อ และปุ่มปิดที่มุมขวาบน */
const AppDialogTitle = ({
  id,
  title,
  description,
  descriptionId,
  media,
  onClose,
  closeId = 'dialog-close-button',
  isCloseDisabled = false,
}: AppDialogTitleProps) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3, flexShrink: 0, px: { xs: 4, sm: 5 }, pt: 4, pb: 4 }}>
    {media}
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <DialogTitle id={id} sx={{ p: 0, overflowWrap: 'anywhere' }}>
        {title}
      </DialogTitle>
      {description && (
        <Typography id={descriptionId} variant='body2' component='div' sx={{ mt: 1, color: 'text.secondary' }}>
          {description}
        </Typography>
      )}
    </Box>
    {onClose && (
      <IconButton
        id={closeId}
        aria-label='ปิด'
        size='small'
        onClick={onClose}
        disabled={isCloseDisabled}
        sx={{ mt: -1, mr: -2, color: 'text.primary' }}
      >
        <Close fontSize='small' />
      </IconButton>
    )}
  </Box>
);

export default AppDialogTitle;
