import { usePathname, useSearchParams } from 'next/navigation';
import { studentProfileHref } from '@/utils/student-profile-navigation';

/** สร้างลิงก์โปรไฟล์พร้อมหน้าต้นทางและตัวกรองใน URL */
export const useStudentProfileHref = (studentKey?: string | null): string => {
  const pathname = usePathname();
  const search = useSearchParams()?.toString();
  return studentProfileHref(studentKey ?? '', search ? `${pathname}?${search}` : pathname);
};
