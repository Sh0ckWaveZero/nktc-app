import Box from '@mui/material/Box';
import Link from 'next/link';
import { useStudentProfileHref } from '@/hooks/use-student-profile-href';
import type { ReactNode } from 'react';
import { useContext } from 'react';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

interface StudentProfileLinkProps {
  /** student.id ไม่ใช่รหัสนักเรียน เว้นไว้ได้เมื่อข้อมูลไม่มี จะแสดงชื่อเฉย ๆ */
  studentKey?: string | null;
  /** ใช้ในหน้าที่มีงานค้างซึ่งจะหายถ้าออกจากหน้า เช่น กำลังเช็คชื่อ */
  newTab?: boolean;
  /** ใส่ data-student-name ที่ชื่อ เพื่อให้ขีดเส้นใต้เฉพาะชื่อเมื่อชี้ */
  children: ReactNode;
}

/** ช่องชื่อนักเรียนในตาราง กดแล้วไปหน้าโปรไฟล์ ใช้เหมือนกันทุกตาราง คนที่ไม่มีสิทธิ์ดูโปรไฟล์จะเห็นแค่ชื่อ */
const StudentProfileLink = ({ studentKey, newTab = false, children }: StudentProfileLinkProps) => {
  const ability = useContext(AbilityContext);
  const href = useStudentProfileHref(studentKey);

  if (!studentKey || !ability?.can('read', 'view-student-page')) return children;

  return (
    <Box
      id={`student-profile-link-${studentKey}`}
      component={Link}
      href={href}
      prefetch={false}
      {...(newTab ? { target: '_blank', rel: 'noopener' } : {})}
      // แถวของบางตารางกดเลือกได้ การเปิดโปรไฟล์ต้องไม่ไปติ๊กแถว
      onClick={(event) => event.stopPropagation()}
      sx={{
        display: 'inline-block',
        maxWidth: '100%',
        minWidth: 0,
        color: 'inherit',
        textDecoration: 'none',
        borderRadius: 1,
        '&:hover [data-student-name]': { textDecoration: 'underline', textUnderlineOffset: '3px' },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'text.primary', outlineOffset: 2 },
      }}
    >
      {children}
    </Box>
  );
};

export default StudentProfileLink;
