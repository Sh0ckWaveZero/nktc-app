import {
  DEFAULT_PERMISSIONS,
  PERMISSIONS,
  ROLES,
  type Permission,
  type PermissionRole,
  type Permissions,
} from './permissions';

export type Subjects = string;
export type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';

export interface AbilityRule {
  action: Actions | readonly Actions[];
  subject: Subjects | readonly Subjects[];
}

export interface AppAbility {
  can(action: Actions | string | undefined, subject: Subjects | string | undefined): boolean;
}

export type ACLObj = {
  action: Actions;
  subject: string;
};

/** สร้างตัวตรวจสิทธิ์แบบ lightweight จากรายการ rule แทน @casl/ability */
export const createAppAbility = (rules: readonly AbilityRule[]): AppAbility => {
  const manageSubjects = new Set<string>();
  const actionSubjects = new Set<string>();
  let hasGlobalManage = false;

  for (const rule of rules) {
    const actions = Array.isArray(rule.action) ? rule.action : [rule.action];
    const subjects = Array.isArray(rule.subject) ? rule.subject : [rule.subject];
    for (const action of actions) {
      for (const subject of subjects) {
        if (action === 'manage' && subject === 'all') {
          hasGlobalManage = true;
        } else if (action === 'manage') {
          manageSubjects.add(subject);
        } else if (subject === 'all') {
          actionSubjects.add(`${action}:all`);
        } else {
          actionSubjects.add(`${action}:${subject}`);
        }
      }
    }
  }

  return {
    can(action, subject) {
      if (!action || !subject) return false;
      return (
        hasGlobalManage ||
        manageSubjects.has(subject) ||
        actionSubjects.has(`${action}:all`) ||
        actionSubjects.has(`${action}:${subject}`)
      );
    },
  };
};

type Access = (may: (permission: Permission) => boolean) => boolean;

const has =
  (permission: Permission): Access =>
  (may) =>
    may(permission);
const hasAll =
  (...permissions: Permission[]): Access =>
  (may) =>
    permissions.every(may);
const hasAny =
  (...permissions: Permission[]): Access =>
  (may) =>
    permissions.some(may);

/** The permission each page needs. Pages that need none are in PERSONAL_PAGES. */
const PAGES: Record<string, Access> = {
  'student-page': has('students.read'),
  'student-list-pages': has('students.read'),
  'view-student-page': has('students.read'),
  'add-student-page': has('students.create'),
  'student-edit-page': has('students.update'),
  'teacher-page': has('teachers.read'),
  'teacher-list-pages': has('teachers.read'),
  'user-list-page': has('accounts.read'),
  'view-user-page': hasAny('teachers.read', 'accounts.read'),
  'record-goodness-page': has('goodness.create'),
  'record-badness-page': has('badness.create'),
  'report-badness-group-page': has('badness.create'),
  'admin-report-check-in-page': hasAll('attendance.read', 'attendance.all'),
  'admin-report-check-in-daily-page': hasAll('attendance.read', 'attendance.all'),
  'admin-report-check-in-weekly-page': hasAll('attendance.read', 'attendance.all'),
  'admin-report-check-in-monthly-page': hasAll('attendance.read', 'attendance.all'),
  'admin-activity-check-in-page': hasAll('activities.read', 'activities.all'),
  'admin-visit-report-page': hasAll('visits.read', 'visits.all'),
  'admin-statistics-page': has('statistics.read'),
  'student-goodness-summary-report': has('rankings.read'),
  'student-badness-summary-report': has('rankings.read'),
  'student-academic-performance-report': has('results.read'),
  'setting-system-page': hasAny(
    'departments.read',
    'classrooms.read',
    'programs.read',
    'academicYears.read',
    'branding.read',
  ),
  'settings-department-list-pages': has('departments.read'),
  'settings-classroom-list-pages': has('classrooms.read'),
  'settings-program-list-pages': has('programs.read'),
  'settings-academic-year-page': has('academicYears.read'),
  'calendar-page': has('calendar.read'),
  'settings-branding-page': has('branding.read'),
  'system-history-page': has('history.read'),
};

/** Pages built on data only that role has: the classrooms a teacher advises, or the student's own record. */
const ROLE_PAGES: Partial<Record<PermissionRole, Record<string, Access>>> = {
  Teacher: {
    'check-in-page': hasAll('attendance.read', 'attendance.create'),
    'report-check-in-page': has('attendance.read'),
    'report-check-in-daily-page': has('attendance.read'),
    'report-check-in-summary-page': has('attendance.read'),
    'activity-check-in-page': hasAll('activities.read', 'activities.create'),
    'daily-check-in-report-activity-page': has('activities.read'),
    'summary-check-in-report-activity-page': has('activities.read'),
    'report-goodness-page': has('goodness.read'),
    'report-badness-page': has('badness.read'),
    'visit-student-page': has('visits.read'),
    'visit-student-list-page': has('visits.read'),
    'create-visit-student-page': hasAll('visits.read', 'visits.create'),
  },
  Student: {
    'student-check-in-report': has('attendance.read'),
    'student-goodness-report': has('goodness.read'),
    'student-sorting-goodness-report': has('goodness.read'),
    'student-badness-report': has('badness.read'),
  },
};
const WITH_ALL_RECORDS: Record<string, Access> = {
  'report-goodness-page': hasAll('goodness.read', 'goodness.all'),
  'report-badness-page': hasAll('badness.read', 'badness.all'),
};

/** The user's own pages, and menu headings, which disappear when nothing is left under them. */
const SECTIONS = ['manage-data', 'about-the-system', 'report-category', 'system-administration', 'security-page'];
const PERSONAL_PAGES: Record<PermissionRole, string[]> = {
  Admin: [
    ...SECTIONS,
    'home-page',
    'account-page',
    'history-page',
    'settings-permissions-page',
    'org-chart-page',
  ],
  Executive: [...SECTIONS, 'home-page', 'account-page', 'account-settings', 'history-page', 'org-chart-page'],
  Teacher: [...SECTIONS, 'home-page', 'account-page', 'account-settings', 'history-page', 'org-chart-page'],
  Student: [...SECTIONS, 'student-overview-page', 'student-change-password'],
  Parent: [...SECTIONS, 'home-page'],
};

const isPermissionRole = (role: string): role is PermissionRole => (ROLES as readonly string[]).includes(role);

const defineRulesFor = (role: string, subject: string, permissions?: Permissions): AbilityRule[] => {
  if (!isPermissionRole(role)) {
    return [{ action: ['read', 'create', 'update', 'delete'], subject }];
  }

  const granted = permissions ?? DEFAULT_PERMISSIONS[role];
  const may = (permission: Permission) => granted[permission];
  const pages = [PAGES, WITH_ALL_RECORDS, ROLE_PAGES[role] ?? {}].flatMap((group) =>
    Object.keys(group).filter((page) => group[page](may)),
  );

  return [{ action: 'manage', subject: [...PERSONAL_PAGES[role], ...pages, ...PERMISSIONS.filter(may)] }];
};

export const buildAbilityFor = (role: string, subject: string, permissions?: Permissions): AppAbility =>
  createAppAbility(defineRulesFor(role, subject, permissions));
