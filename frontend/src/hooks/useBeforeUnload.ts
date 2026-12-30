'use client';

import { useEffect } from 'react';

/** เตือนผู้ใช้ก่อนปิดแท็บหรือรีเฟรชหน้าเว็บเมื่อยังมีข้อมูลที่ยังไม่บันทึก */
export const useBeforeUnload = (shouldWarn: boolean): void => {
  useEffect(() => {
    if (!shouldWarn) return;

    const handleBeforeUnload = (event: Event) => {
      event.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [shouldWarn]);
};
