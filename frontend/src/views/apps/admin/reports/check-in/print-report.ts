import type { CheckInClassroom } from '@/types/apps/reportCheckIn';

interface PrintOptions {
  rows: CheckInClassroom[];
  statuses: readonly (readonly ['present' | 'absent' | 'late' | 'leave' | 'internship', string])[];
  title: string;
  periodLabel: string;
  scope: string;
  unit: string;
  college: string;
}

/** เปิด print dialog เพื่อพิมพ์หรือบันทึกรายงาน A4 เป็น PDF */
export const printReport = ({ rows, statuses, title, periodLabel, scope, unit, college }: PrintOptions): void => {
  const frame = document.createElement('iframe');
  frame.title = 'พิมพ์รายงาน';
  frame.style.cssText = 'position:fixed;left:-10000px;width:210mm;height:297mm;border:none';
  document.body.append(frame);
  const doc = frame.contentDocument;
  const target = frame.contentWindow;
  if (!doc || !target) {
    frame.remove();
    throw new Error('Print unavailable');
  }
  doc.documentElement.lang = 'th';
  doc.title = title;
  const style = doc.createElement('style');
  style.textContent =
    '@page{size:A4 portrait;margin:13mm 10mm}body{margin:0;color:#111;font:10pt/1.45 Tahoma,sans-serif}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}th,td{padding:5px 3px;border:1px solid #aaa;text-align:center;overflow-wrap:anywhere}tr{break-inside:avoid}td:first-child{text-align:left}th:first-child{width:34%}thead tr:first-child th{width:auto;border:0;padding-bottom:12px;font-size:12pt;white-space:pre-line}tbody tr:last-child{font-weight:bold}small{display:block;color:#444}';
  doc.head.append(style);
  const table = doc.createElement('table');
  doc.body.append(table);
  const head = table.createTHead();
  const banner = doc.createElement('th');
  banner.colSpan = statuses.length + 2;
  banner.textContent = [college, title, periodLabel, scope].filter(Boolean).join('\n');
  head.insertRow().append(banner);
  const header = head.insertRow();
  for (const label of ['ชั้นปี / ห้องเรียน', ...statuses.map(([, name]) => name), 'รวม (' + unit + ')']) {
    const cell = doc.createElement('th');
    cell.textContent = label;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const room of rows) {
    const tr = body.insertRow();
    const name = tr.insertCell();
    name.textContent = room.name || 'ไม่ระบุห้อง';
    const sub = doc.createElement('small');
    sub.textContent = room.department?.name || '';
    name.append(sub);
    if (!room.checkInDate && !room.total) {
      const cell = tr.insertCell();
      cell.colSpan = statuses.length + 1;
      cell.textContent = 'ยังไม่ได้เช็กชื่อ';
      continue;
    }
    for (const [key] of statuses) tr.insertCell().textContent = String(room[key]);
    tr.insertCell().textContent = String(room.total);
  }
  const sum = body.insertRow();
  sum.insertCell().textContent = 'รวม ' + rows.length + ' ห้อง';
  for (const key of [...statuses.map(([key]) => key), 'total' as const])
    sum.insertCell().textContent = rows.reduce((n, r) => n + r[key], 0).toLocaleString('th-TH');
  target.addEventListener('afterprint', () => frame.remove(), { once: true });
  target.focus();
  target.print();
};
