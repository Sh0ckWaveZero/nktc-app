/** ตัดคำนำหน้าชื่อก่อนสร้างอักษรย่อสำหรับ Avatar */
export const withoutNameTitle = (fullName: string): string =>
  fullName.trim().replace(/^(นางสาว|นาย|นาง|เด็กชาย|เด็กหญิง)\s*/, '');
