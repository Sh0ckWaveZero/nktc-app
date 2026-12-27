/** รูปแบบผลลัพธ์รวมของ palette ค้นหา: เมนูจาก navigation และนักเรียนจาก API */

export interface MenuSearchItem {
  kind: 'menu';
  title: string;
  path: string;
  /** subtitle ของแถวคือปลายทางเสมอ */
  subtitle: string;
}

export interface StudentSearchItem {
  kind: 'student';
  id: string;
  title: string;
  subtitle: string;
  path: string;
}

export type SearchResult = MenuSearchItem | StudentSearchItem;
