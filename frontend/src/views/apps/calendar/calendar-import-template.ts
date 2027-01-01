const EXAMPLES = [
  ['ชื่อกิจกรรม*', 'ประเภท*', 'วันเริ่มต้น*', 'วันสิ้นสุด', 'เวลาเริ่ม', 'เวลาสิ้นสุด', 'สถานที่', 'ผู้เข้าร่วม', 'รายละเอียด'],
  ['พิธีไหว้ครู', 'กิจกรรม', '11/06/2569', '', '08:30', '11:00', 'หอประชุมใหญ่', 'นักเรียนและครูทุกคน', ''],
  ['สอบกลางภาค', 'สอบ', '03/08/2569', '07/08/2569', '', '', '', '', ''],
];

/** แบบฟอร์มพร้อมตัวอย่าง ช่องวันที่เป็นข้อความ เพื่อไม่ให้ Excel สลับวันกับเดือนหรือเปลี่ยน พ.ศ. */
export const downloadCalendarTemplate = async (type: 'xlsx' | 'csv') => {
  const XLSX = await import('xlsx');
  const sheet = XLSX.utils.aoa_to_sheet(EXAMPLES);
  sheet['!cols'] = [30, 12, 14, 14, 12, 12, 24, 24, 40].map((wch) => ({ wch }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'กิจกรรม');
  XLSX.writeFile(workbook, `calendar-template.${type}`, { bookType: type });
};
