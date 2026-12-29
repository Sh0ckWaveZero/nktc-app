import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import type { CheckInClassroom } from '@/types/apps/reportCheckIn';
import type { ReportStatuses } from './report-config';

export interface ReportFilters {
  search: string;
  /** รายการว่างคือทุกชั้นปี */
  years: string[];
  /** รายการว่างคือทุกแผนก */
  departments: string[];
  status: string;
  sort: string;
  isPendingOnly: boolean;
  expanded: string[] | null;
}

const departmentKey = (room: CheckInClassroom): string => room.department?.id || 'unassigned';
const departmentName = (room: CheckInClassroom): string => room.department?.name || 'ไม่ระบุแผนก';
const normalize = (text: string): string => text.trim().replaceAll(' ', '').toLowerCase();

const levelOf = (room: CheckInClassroom): string => {
  const match = room.name?.match(/^(ปวช|ปวส)\.?\s*(\d+)\//);
  return match?.slice(1).join('. ') || room.level?.levelName || 'ไม่ระบุระดับชั้น';
};

const groupRooms = (rooms: CheckInClassroom[], keyOf: (room: CheckInClassroom) => string) => {
  const groups = new Map<string, CheckInClassroom[]>();
  for (const room of rooms) {
    const key = keyOf(room);
    const group = groups.get(key);
    if (group) group.push(room);
    else groups.set(key, [room]);
  }
  return groups;
};

const presentRate = (room: CheckInClassroom, empty: number): number => (room.total ? room.present / room.total : empty);
const byName = (a: CheckInClassroom, b: CheckInClassroom): number =>
  (a.name ?? '').localeCompare(b.name ?? '', 'th', { numeric: true });
const SORTERS: Record<string, typeof byName> = {
  absent: (a, b) => b.absent - a.absent,
  rate: (a, b) => presentRate(b, -1) - presentRate(a, -1),
  low: (a, b) => presentRate(a, 2) - presentRate(b, 2),
};
const compareRooms = (sort: string) => (a: CheckInClassroom, b: CheckInClassroom) =>
  SORTERS[sort]?.(a, b) || byName(a, b);

/** ตัดห้องที่ไม่มีนักเรียนและไม่มีบันทึกในช่วงนั้นออก */
export const getReportRooms = (rooms: CheckInClassroom[] = []): CheckInClassroom[] =>
  rooms.filter((room) => room.studentCount !== 0 || room.total > 0 || Boolean(room.checkInDate));

/** จัดกลุ่ม กรอง และเรียงห้อง ให้การ์ด ตาราง และไฟล์ส่งออกใช้ห้องชุดเดียวกัน */
export const buildReportView = (rooms: CheckInClassroom[], filters: ReportFilters, statuses: ReportStatuses) => {
  const { isPendingOnly, expanded } = filters;
  const query = normalize(filters.search);
  const selectedDepartments = new Set(filters.departments);
  const selectedStatus = statuses.find(([key]) => key === filters.status);
  const groups = groupRooms(rooms, levelOf);
  const years = [...groups.keys()].sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
  const departments = [...new Map(rooms.map((room) => [departmentKey(room), departmentName(room)]))].sort((a, b) =>
    a[1].localeCompare(b[1], 'th'),
  );
  const matches = (room: CheckInClassroom): boolean =>
    (!isPendingOnly || !room.checkInDate) &&
    (!selectedStatus || room[selectedStatus[0]] > 0) &&
    matchesFacet(filters.departments, departmentKey(room)) &&
    normalize((room.name ?? '') + departmentName(room)).includes(query);

  const visible = years.flatMap((level) => {
    if (!matchesFacet(filters.years, level)) return [];
    const group = (groups.get(level) ?? []).filter(matches).sort(compareRooms(filters.sort));
    if (!group.length) return [];
    const byDepartment = groupRooms(group, departmentKey);
    const sections = departments.flatMap(([id, name]) => {
      const members = byDepartment.get(id);
      return members ? [{ key: level + ':' + id, name, rooms: members }] : [];
    });
    return [{ level, group, sections }];
  });

  const summaryRooms = visible.flatMap(({ sections }) => sections.flatMap((section) => section.rooms));
  const levels = visible.flatMap(({ level, sections }) => [level, ...sections.map((section) => section.key)]);
  const isNarrowed = Boolean(query || filters.departments.length || isPendingOnly || selectedStatus);
  const defaultOpen = isNarrowed ? levels : filters.years;
  const openLevels: ReadonlySet<string> = new Set(expanded ?? defaultOpen);

  return {
    years,
    departments,
    visible,
    summaryRooms,
    levels,
    openLevels,
    allOpen: levels.length > 0 && levels.every((key) => openLevels.has(key)),
    total: summaryRooms.reduce((sum, room) => sum + room.total, 0),
    checkedCount: summaryRooms.filter((room) => room.checkInDate).length,
    hasFilters: isNarrowed || filters.years.length > 0,
    scopeLabel: [
      filters.years.join(', '),
      departments
        .filter(([id]) => selectedDepartments.has(id))
        .map(([, name]) => name)
        .join(', '),
      filters.search.trim(),
      selectedStatus?.[1],
      isPendingOnly && 'ยังไม่ได้เช็กชื่อ',
    ]
      .filter(Boolean)
      .join(' / '),
  };
};

export type ReportView = ReturnType<typeof buildReportView>;
