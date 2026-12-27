import type { VerticalNavItemsType } from '@/@core/layouts/types';
import navigation from '@/navigation/vertical';

// ชื่อเฉพาะของเส้นทางที่ไม่มีในเมนู หรือต้องการชื่อต่างจากเมนู (key ไม่รวม id ของรายการ)
const ROUTE_TITLES: Record<string, string> = {
  '/': 'หน้าหลัก',
  '/apps/visit/sdq': 'ประเมิน SDQ',
  '/apps/settings/classroom': 'จัดการห้องเรียน',
  '/apps/admin/reports/statistics': 'สถิติการใช้งานระบบ',
  '/apps/admin/reports/check-in/daily': 'รายงานเสาธงรายวัน',
  '/apps/admin/reports/activity-check-in/daily': 'รายงานกิจกรรมรายวัน',
  '/apps/student/view': 'ข้อมูลนักเรียน',
  '/apps/student/edit': 'แก้ไขข้อมูลนักเรียน',
  '/apps/user/view': 'ข้อมูลผู้ใช้',
  '/apps/student/add': 'เพิ่มนักเรียน',
  '/apps/visit/add': 'เพิ่มบันทึกเยี่ยมบ้าน',
  '/apps/reports/student/goodness-report': 'รายงานความดีของนักเรียน',
  '/apps/reports/student/badness-report': 'รายงานพฤติกรรมที่ไม่เหมาะสมของนักเรียน',
  '/pages/account-settings': 'ตั้งค่าบัญชี',
  '/pages/history': 'ประวัติการใช้งาน',
  '/acl': 'ไม่มีสิทธิ์เข้าถึง',
};

// เรียกครั้งเดียวตอนโหลดโมดูล ไม่ใช่ต่อ render
const NAV_ITEMS = navigation();

// ตัด trailing slashes ออก ('/apps/student/list/' → '/apps/student/list') เส้นทางที่ว่างถือเป็น '/'
const normalizePathname = (pathname: string): string => {
  const withoutTrailingSlashes = pathname.replace(/\/+$/, '');
  return withoutTrailingSlashes.length > 0 ? withoutTrailingSlashes : '/';
};

// ตัด segment สุดท้ายออกเพื่อหาชื่อของหน้าแม่ ('/apps/student/view/abc' → '/apps/student/view')
const dropLastSegment = (pathname: string): string => {
  const parentPath = pathname.slice(0, pathname.lastIndexOf('/'));
  return parentPath.length > 0 ? parentPath : '/';
};

// ค้นหา title ของรายการเมนูที่ path ตรงกัน แบบ recursive ผ่าน children (ลูกของเมนูกลุ่มจะได้ prefix เป็น title กลุ่มแม่)
const findNavTitle = (items: VerticalNavItemsType, path: string, groupTitle?: string): string | undefined => {
  for (const item of items) {
    if ('path' in item && item.path === path) {
      return groupTitle ? `${groupTitle} · ${item.title}` : item.title;
    }
    if ('children' in item && item.children) {
      // รายการแม่ที่มี title แต่ไม่มี path คือเมนูกลุ่ม ใช้เป็น prefix ที่ใกล้ที่สุดของรายการลูก
      const nearestGroupTitle =
        'title' in item && item.title && !('path' in item && item.path) ? item.title : groupTitle;
      const childTitle = findNavTitle(item.children, path, nearestGroupTitle);
      if (childTitle !== undefined) return childTitle;
    }
  }
  return undefined;
};

// ชื่อของเส้นทางหนึ่งระดับ: ชื่อเฉพาะ (explicit map) มาก่อน แล้วตามด้วยรายการเมนู
const lookupTitle = (path: string): string | undefined => ROUTE_TITLES[path] ?? findNavTitle(NAV_ITEMS, path);

/**
 * หาชื่อหน้าสำหรับ app bar จาก pathname (English: resolve page title)
 * - ตัด trailing slashes ก่อนจับคู่ เพื่อไม่ให้ trailing slash ทำให้จับคู่ล้มเหลว
 * - เส้นทางที่ตรงเมนูใช้ title ของเมนู ส่วนหน้ารายการ (มี id ต่อท้าย) ใช้ title ของหน้าแม่
 * - ลูกของเมนูกลุ่ม (แม่มี title แต่ไม่มี path) แสดงเป็น `title กลุ่ม · title ลูก`
 * - เส้นทางที่ไม่รู้จักคืน `undefined` ไม่คืน segment ดิบหรือชื่อ default
 */
export const getAppBarTitle = (pathname: string): string | undefined => {
  const currentPath = normalizePathname(pathname);
  const currentTitle = lookupTitle(currentPath);
  if (currentTitle !== undefined) return currentTitle;
  const parentPath = dropLastSegment(currentPath);
  if (parentPath === currentPath) return undefined;
  return lookupTitle(parentPath);
};
