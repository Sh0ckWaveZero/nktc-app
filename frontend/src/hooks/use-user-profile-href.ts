import { usePathname, useSearchParams } from 'next/navigation';
import { userProfileHref } from '@/utils/user-profile-navigation';

/** สร้างลิงก์หน้าข้อมูลผู้ใช้พร้อมหน้าต้นทางและตัวกรองใน URL */
export const useUserProfileHref = (id?: string | null, from?: 'users'): string => {
  const pathname = usePathname();
  const search = useSearchParams()?.toString();
  const returnTo = pathname ? (search ? `${pathname}?${search}` : pathname) : null;
  return userProfileHref(id ?? '', { from, returnTo });
};
