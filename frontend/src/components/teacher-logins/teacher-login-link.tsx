import Link from '@mui/material/Link';
import type { ReactNode } from 'react';

interface TeacherLoginLinkProps {
  id: string;
  /** ชื่อปุ่มสำหรับ screen reader เมื่อเนื้อหาเป็นแค่ตัวเลข */
  label?: string;
  children: ReactNode;
  /** ไม่ส่งแปลว่าไม่มีสิทธิ์ดู จึงแสดงเป็นข้อความธรรมดา */
  onClick?: () => void;
}

/** ข้อความในตารางที่กดแล้วเปิดประวัติการใช้งานของครู */
const TeacherLoginLink = ({ id, label, children, onClick }: TeacherLoginLinkProps) =>
  onClick ? (
    <Link
      id={id}
      component='button'
      type='button'
      underline='hover'
      aria-haspopup='dialog'
      aria-label={label}
      onClick={onClick}
      sx={{ font: 'inherit', textAlign: 'inherit', minWidth: 24, minHeight: 24 }}
    >
      {children}
    </Link>
  ) : (
    <>{children}</>
  );

export default TeacherLoginLink;
