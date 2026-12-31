/**
 * What an admin can switch on or off for each role. The values live in the database; this only lists what can be
 * chosen and what a role has until it is changed. A copy of the backend's registry, kept equal by a spec.
 * `all` means the records of everyone, not only the user's own.
 */
export const RESOURCE_ACTIONS = {
  students: ['read', 'create', 'update', 'delete'],
  studentImport: ['create'],
  teachers: ['read', 'create', 'update', 'delete'],
  accounts: ['read', 'create', 'update', 'delete'],
  attendance: ['read', 'create', 'update', 'delete', 'all'],
  activities: ['read', 'create', 'update', 'delete', 'all'],
  goodness: ['read', 'create', 'delete', 'all'],
  badness: ['read', 'create', 'delete', 'all'],
  visits: ['read', 'create', 'update', 'all'],
  rankings: ['read'],
  statistics: ['read'],
  results: ['read'],
  departments: ['read', 'create', 'update', 'delete'],
  classrooms: ['read', 'create', 'update', 'delete'],
  programs: ['read', 'create', 'update', 'delete'],
  academicYears: ['read', 'create', 'update'],
  calendar: ['read', 'create', 'update', 'delete'],
  branding: ['read', 'update'],
  settings: ['update'],
  history: ['read'],
} as const;

export const ROLES = ['Admin', 'Executive', 'Teacher', 'Student', 'Parent'] as const;
export type PermissionRole = (typeof ROLES)[number];

type Resources = typeof RESOURCE_ACTIONS;
export type Permission = { [R in keyof Resources]: `${R}.${Resources[R][number]}` }[keyof Resources];
export type Permissions = Record<Permission, boolean>;

export const PERMISSIONS = Object.entries(RESOURCE_ACTIONS).flatMap(([resource, actions]) =>
  actions.map((action) => `${resource}.${action}` as Permission),
);

/** These are recorded in the name of a teacher with a classroom, so no other role can have them. */
const NEEDS_TEACHER: Permission[] = ['attendance.create', 'activities.create', 'visits.create', 'visits.update'];

export const isAvailable = (role: PermissionRole, permission: Permission): boolean =>
  role === 'Teacher' || !NEEDS_TEACHER.includes(permission);

const only = (...granted: Permission[]): Permissions =>
  Object.fromEntries(PERMISSIONS.map((key) => [key, granted.includes(key)])) as Permissions;

export const DEFAULT_PERMISSIONS: Record<PermissionRole, Permissions> = {
  Admin: only(
    ...PERMISSIONS.filter(
      (key) => isAvailable('Admin', key) && !['goodness.create', 'badness.create', 'results.read'].includes(key),
    ),
  ),
  Executive: only(
    'students.read',
    'teachers.read',
    'attendance.read',
    'attendance.all',
    'activities.read',
    'activities.all',
    'goodness.read',
    'goodness.all',
    'badness.read',
    'badness.all',
    'visits.read',
    'visits.all',
    'rankings.read',
    'statistics.read',
    'departments.read',
    'classrooms.read',
    'programs.read',
    'academicYears.read',
    'calendar.read',
    'history.read',
  ),
  Teacher: only(
    'students.read',
    'students.create',
    'students.update',
    'attendance.read',
    'attendance.create',
    'attendance.update',
    'attendance.delete',
    'activities.read',
    'activities.create',
    'activities.update',
    'activities.delete',
    'goodness.read',
    'goodness.create',
    'goodness.delete',
    'badness.read',
    'badness.create',
    'badness.delete',
    'visits.read',
    'visits.create',
    'visits.update',
    'rankings.read',
    'calendar.read',
  ),
  Student: only('attendance.read', 'activities.read', 'goodness.read', 'badness.read', 'rankings.read', 'results.read'),
  Parent: only(),
};

export const ACTION_COLUMNS = ['read', 'create', 'update', 'delete', 'all'] as const;
export type PermissionAction = (typeof ACTION_COLUMNS)[number];

export const ACTION_LABELS: Record<PermissionAction, string> = {
  read: 'ดู',
  create: 'เพิ่ม',
  update: 'แก้ไข',
  delete: 'ลบ',
  all: 'ของทุกคน',
};

export const ROLE_LABELS: Record<PermissionRole, string> = {
  Admin: 'ผู้ดูแลระบบ',
  Executive: 'ผู้บริหาร',
  Teacher: 'ครู',
  Student: 'นักเรียน',
  Parent: 'ผู้ปกครอง',
};

type ResourceId = keyof Resources;

interface PermissionGroup {
  title: string;
  resources: { id: ResourceId; title: string; note?: string }[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    title: 'บุคลากรและนักเรียน',
    resources: [
      { id: 'students', title: 'นักเรียน', note: 'ดูข้อมูลของทุกคน แก้ไขรวมการบันทึกว่าจบการศึกษา' },
      { id: 'studentImport', title: 'นำเข้ารายชื่อนักเรียนจากไฟล์' },
      { id: 'teachers', title: 'ครู / บุคลากร', note: 'รวมห้องที่ปรึกษาและการนำเข้าจากไฟล์' },
    ],
  },
  {
    title: 'บันทึกและรายงาน',
    resources: [
      { id: 'attendance', title: 'เช็คชื่อหน้าเสาธง' },
      { id: 'activities', title: 'เช็คชื่อกิจกรรม' },
      { id: 'goodness', title: 'ความดี' },
      { id: 'badness', title: 'พฤติกรรมที่ไม่เหมาะสม' },
      { id: 'visits', title: 'การเยี่ยมบ้าน', note: 'เพิ่มรวมแบบประเมิน SDQ' },
      { id: 'rankings', title: 'ลำดับคะแนนความดีและความประพฤติ' },
      { id: 'statistics', title: 'สถิติการใช้งานระบบ' },
      { id: 'results', title: 'ประกาศผลการเรียน' },
    ],
  },
  {
    title: 'การตั้งค่าระบบ',
    resources: [
      { id: 'departments', title: 'แผนกวิชา' },
      { id: 'classrooms', title: 'ห้องเรียน', note: 'แก้ไขรวมการเลื่อนชั้น ลบรวมการลบนักเรียนทั้งห้อง' },
      { id: 'programs', title: 'สาขาวิชา' },
      { id: 'academicYears', title: 'ปีการศึกษา', note: 'แก้ไขคือการเปิดใช้ปีใหม่ มีผลกับทุกคนในระบบ' },
      { id: 'calendar', title: 'ปฏิทิน', note: 'แก้ไขรวมการตั้งค่าภาคเรียน' },
      { id: 'branding', title: 'อัตลักษณ์เว็บไซต์' },
      { id: 'settings', title: 'ค่ากลางของระบบ' },
      {
        id: 'accounts',
        title: 'จัดการผู้ใช้งาน',
        note: 'ดูรายชื่อและสถานะความปลอดภัยของทุกบัญชี สิทธิ์แก้ไขรวมการเปลี่ยนรหัสผ่านและรีเซ็ต MFA หรือ Passkey',
      },
      { id: 'history', title: 'ประวัติทั้งระบบ' },
    ],
  },
];

/** The permission behind one cell, if the resource has that action. */
export const getPermission = (resource: ResourceId, action: PermissionAction): Permission | undefined =>
  PERMISSIONS.find((permission) => permission === `${resource}.${action}`);

const RESOURCES = PERMISSION_GROUPS.flatMap(({ resources }) => resources);

export const PERMISSION_LABELS = Object.fromEntries(
  PERMISSIONS.map((permission) => {
    const [id, action] = permission.split('.') as [ResourceId, PermissionAction];
    const title = RESOURCES.find((resource) => resource.id === id)?.title ?? id;
    return [permission, action === 'all' ? `${title}ของทุกคน` : `${ACTION_LABELS[action]}${title}`];
  }),
) as Record<Permission, string>;

/** Names of the history fields, such as "ครู: ลบนักเรียน". */
export const ROLE_PERMISSION_LABELS: Record<string, string> = Object.fromEntries(
  ROLES.flatMap((role) =>
    PERMISSIONS.map((permission) => [
      `${role}.${permission}`,
      `${ROLE_LABELS[role]}: ${PERMISSION_LABELS[permission]}`,
    ]),
  ),
);
