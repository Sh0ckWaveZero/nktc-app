import type { CheckInClassroom, ReportCheckIn } from '@/types/apps/reportCheckIn';
import { formatDateThai, formatLongDateThai } from '@/utils/datetime';

export const ADMIN_ACTIVITY_TYPES = [
  { value: 'CLUB', label: 'กิจกรรมชมรมวิชาชีพ' },
  { value: 'AST', label: 'กิจกรรม อวท.' },
  { value: 'SCOUT', label: 'กิจกรรมลูกเสือ' },
];

export const getActivityTypeLabel = (activityType?: string) => {
  return ADMIN_ACTIVITY_TYPES.find((type) => type.value === activityType)?.label || 'กิจกรรม';
};

const sanitizeFileSegment = (value: string) => {
  return (
    value
      .trim()
      // eslint-disable-next-line no-control-regex
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-')
      .replace(/\s+/g, '_')
  );
};

const getNoteEntriesForExport = (row: CheckInClassroom) => {
  if (row.noteEntries?.length) {
    return row.noteEntries;
  }

  if (row.checkInDate) {
    return [{ date: row.checkInDate, note: row.note ?? null }];
  }

  return [];
};

const buildNoteRows = (rows: CheckInClassroom[]) => {
  const noteRows = rows.flatMap((row) => {
    const noteEntries = getNoteEntriesForExport(row);

    if (noteEntries.length === 0) {
      return [];
    }

    return noteEntries
      .filter((entry) => entry.note?.trim())
      .map((entry) => [
        row.level?.levelName || '-',
        row.name || '-',
        row.department?.name || '-',
        entry.date ? formatLongDateThai(entry.date) : '-',
        entry.note?.trim() || '-',
      ]);
  });

  if (noteRows.length > 0) {
    return noteRows;
  }

  return [['-', '-', '-', '-', 'ไม่มีบันทึกหมายเหตุ']];
};

interface ExportAdminCheckInReportParams {
  report: ReportCheckIn;
  activityType?: string;
  unit: string;
  statuses: readonly (readonly ['present' | 'absent' | 'leave' | 'late' | 'internship', string])[];
  reportTitle: string;
  periodLabel: string;
  filePrefix: string;
  scopeLabel?: string;
}

export const exportAdminCheckInReport = async ({
  report,
  statuses,
  unit,
  activityType,
  reportTitle,
  periodLabel,
  filePrefix,
  scopeLabel,
}: ExportAdminCheckInReportParams) => {
  const rows = report.checkIn ?? [];

  if (rows.length === 0) {
    return;
  }

  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();
  const exportedAt = new Date();
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const counts = (group: CheckInClassroom[], denominator: number) =>
    statuses.flatMap(([key]) => {
      const count = group.reduce((sum, row) => sum + row[key], 0);
      return [count, denominator ? Number(((100 * count) / denominator).toFixed(2)) : null];
    });
  const headers = [
    [activityType ? 'ประเภทกิจกรรม: ' + getActivityTypeLabel(activityType) : 'หน่วย: ' + unit],
    ['ช่วงรายงาน: ' + periodLabel],
    ['วันที่ส่งออก: ' + formatDateThai(exportedAt, { day: '2-digit', month: 'short', year: 'numeric' })],
    [scopeLabel ? 'ตัวกรอง: ' + scopeLabel : 'ทุกห้องเรียน', rows.length + ' ห้อง'],
  ];
  const labels = [
    'ระดับชั้น',
    'ห้องเรียน',
    'แผนกวิชา',
    ...statuses.flatMap(([, name]) => [name, name + ' (%)']),
    'รวม (' + unit + ')',
    'วันที่เช็กชื่อล่าสุด',
  ];
  const summary = XLSX.utils.aoa_to_sheet([
    [reportTitle],
    ...headers,
    labels,
    ...rows.map((row) => [
      row.level?.levelName || '',
      row.name || '',
      row.department?.name || '',
      ...counts([row], row.total),
      row.total,
      row.checkInDate ? formatLongDateThai(row.checkInDate) : 'ยังไม่ได้เช็กชื่อ',
    ]),
    ['รวม', null, null, ...counts(rows, total), total],
  ]);
  summary['!cols'] = [16, 42, 32, ...statuses.flatMap(() => [16, 19]), 14, 26].map((wch) => ({ wch }));
  summary['!autofilter'] = { ref: 'A6:' + XLSX.utils.encode_col(labels.length - 1) + (6 + rows.length) };
  XLSX.utils.book_append_sheet(workbook, summary, 'สรุป');
  if (activityType) {
    const notes = XLSX.utils.aoa_to_sheet([
      ['รายละเอียดหมายเหตุรายวัน'],
      ...headers,
      ['ระดับชั้น', 'ห้องเรียน', 'แผนกวิชา', 'วันที่', 'หมายเหตุ'],
      ...buildNoteRows(rows),
    ]);
    notes['!cols'] = [16, 42, 32, 24, 64].map((wch) => ({ wch }));
    XLSX.utils.book_append_sheet(workbook, notes, 'หมายเหตุรายวัน');
  }
  const prefix = activityType ? filePrefix + '_' + activityType.toLowerCase() : filePrefix;
  XLSX.writeFile(workbook, sanitizeFileSegment(prefix) + '_' + new Date().toISOString().slice(0, 10) + '.xlsx');
};
