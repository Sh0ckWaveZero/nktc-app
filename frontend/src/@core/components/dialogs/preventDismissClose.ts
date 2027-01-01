/** กันการปิด Dialog/Drawer เมื่อคลิกพื้นหลังหรือกด Escape ให้ปิดได้เฉพาะปุ่มปิด (X) หรือปุ่มในหน้าต่าง */
export const ignoreBackdropClose =
  (onClose?: () => void) =>
  (_event: object, reason: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick' || reason === 'escapeKeyDown') return;
    onClose?.();
  };
