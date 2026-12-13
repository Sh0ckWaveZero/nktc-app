import { useEffect, useState } from 'react';

/**
 * คืนค่าล่าสุดของ value หลังจาก value หยุดเปลี่ยนครบ delay มิลลิวินาที
 * ใช้หน่วงงานที่เปลืองทรัพยากร เช่น การขอข้อมูลตามช่องค้นหาที่ยังพิมพ์ไม่จบ
 */
export const useDebouncedValue = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);

    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};
