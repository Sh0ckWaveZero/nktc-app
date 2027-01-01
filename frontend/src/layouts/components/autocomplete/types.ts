import type { NavLink } from '@/@core/layouts/types';

/** รูปแบบผลลัพธ์รวมของ palette ค้นหา: เมนูจาก navigation และนักเรียนจาก API */

export interface MenuSearchItem {
  kind: 'menu';
  title: string;
  path: string;
  icon: NavLink['icon'];
  /** หัวข้อ section ในเมนูที่รายการนี้อยู่ */
  group: string;
  /** ชื่อเมนูแม่ ใช้แยกรายการชื่อซ้ำ เช่น "รายบุคคล" */
  detail?: string;
}

export interface StudentSearchItem {
  kind: 'student';
  id: string;
  title: string;
  path: string;
  group: string;
  /** ห้องเรียน */
  detail?: string;
}

export type SearchResult = MenuSearchItem | StudentSearchItem;
