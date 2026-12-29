import { createContext } from 'react';

/** true ในที่ที่มีพื้นที่พอ เช่น แผงรายละเอียดของแถวบนมือถือ ให้ RowActionsMenu แสดงตัวเลือกทั้งหมดเลยโดยไม่ต้องกด ••• ก่อน */
const RowActionsInlineContext = createContext(false);

export default RowActionsInlineContext;
