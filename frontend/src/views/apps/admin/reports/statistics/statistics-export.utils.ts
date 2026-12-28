import { formatDateForAPI, formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import type { TermStatisticsResponse } from '@/hooks/queries/useStatistics';

import { formatThaiDateTime } from './statistics-format.utils';

export const exportStatisticsWorkbook = async (
  statistics: TermStatisticsResponse,
  termStartDate: Date,
  termEndDate: Date,
) => {
  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();
  const { summary, studentCheckInStats, teacherUsageStats, dailyBreakdown } = statistics;

  const summarySheetData = [
    ['สถิติการใช้งานระบบ'],
    [`ข้อมูลตั้งแต่ ${formatThaiDate(termStartDate)} ถึง ${formatThaiDate(termEndDate)}`],
    [`แผนก: ${summary.scope.departmentName ?? 'ทุกแผนก'}`],
    [`สาขา: ${summary.scope.programName ?? 'ทุกสาขา'}`],
    [],
    ['ภาพรวม'],
    ['นักเรียนในขอบเขต', summary.scope.totalStudents],
    ['ครูในขอบเขต', summary.scope.totalTeachers],
    ['จำนวนวันที่มีการเช็คชื่อ', studentCheckInStats.totalCheckInDays],
    ['จำนวนรายการที่ถูกเช็คชื่อ', studentCheckInStats.checkedRecords],
    ['อัตราเข้าแถวเฉลี่ย', `${studentCheckInStats.averageAttendanceRate.toFixed(2)}%`],
    ['มาเข้าแถว', studentCheckInStats.studentsCheckedIn, `${studentCheckInStats.checkInPercentage.toFixed(2)}%`],
    [
      'ไม่มาตามปกติ',
      studentCheckInStats.studentsNotCheckedIn,
      `${studentCheckInStats.notCheckedInPercentage.toFixed(2)}%`,
    ],
    [],
    ['แยกตามสถานะ'],
    ['มาเข้าแถว', studentCheckInStats.totals.present],
    ['ขาด', studentCheckInStats.totals.absent],
    ['สาย', studentCheckInStats.totals.late],
    ['ลา', studentCheckInStats.totals.leave],
    ['ฝึกงาน', studentCheckInStats.totals.internship],
    [],
    ['การเช็คชื่อของครู'],
    ['ครูทั้งหมด', teacherUsageStats.totalTeachers],
    ['ครูที่เช็คชื่อแล้ว', teacherUsageStats.activeTeachers, `${teacherUsageStats.activePercentage.toFixed(2)}%`],
    ['ครูที่ยังไม่เช็คชื่อ', teacherUsageStats.inactiveTeachers, `${teacherUsageStats.inactivePercentage.toFixed(2)}%`],
  ];

  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(summarySheetData), 'ภาพรวม');

  const dailySheetData = [
    ['วันที่', 'มาเข้าแถว', 'ขาด', 'สาย', 'ลา', 'ฝึกงาน', 'เช็คชื่อรวม', 'นักเรียนในขอบเขต', 'อัตราเข้าแถว (%)'],
    ...dailyBreakdown.map((row) => [
      formatThaiDate(new Date(row.date)),
      row.present,
      row.absent,
      row.late,
      row.leave,
      row.internship,
      row.checkedRecords,
      row.totalStudents,
      row.attendanceRate.toFixed(2),
    ]),
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(dailySheetData), 'สถิติรายวัน');

  const teacherSheetData = [
    ['รหัสครู', 'ชื่อครู', 'แผนก', 'สาขา', 'จำนวนครั้งที่เช็คชื่อ', 'เช็คชื่อล่าสุด', 'สถานะ'],
    ...teacherUsageStats.teacherActivityDetails.map((teacher) => [
      teacher.teacherId,
      teacher.teacherName,
      teacher.department ?? '-',
      teacher.program ?? '-',
      teacher.checkInCount,
      formatThaiDateTime(teacher.lastCheckInDate),
      teacher.isActive ? 'เช็คชื่อแล้ว' : 'ยังไม่เช็คชื่อ',
    ]),
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(teacherSheetData), 'สถิติครู');

  XLSX.writeFile(workbook, `สถิติการใช้งานระบบ_${formatDateForAPI(termStartDate)}_${formatDateForAPI(termEndDate)}.xlsx`);
};
