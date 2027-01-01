import { createContext } from 'react';

/** ปิดเมนูแถวจากข้างใน — มีค่าเฉพาะภายใน RowActionsMenu นอก Provider จะได้ null ผู้ใช้งานต้องไม่ปล่อยให้เงียบ */
const RowMenuCloseContext = createContext<(() => void) | null>(null);

export default RowMenuCloseContext;
