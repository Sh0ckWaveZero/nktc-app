import { describe, expect, it } from 'vitest';
import * as backend from '../../../../backend-elysia/src/modules/permissions/registry';
import { buildAbilityFor } from '../acl';
import {
  DEFAULT_PERMISSIONS,
  PERMISSIONS,
  PERMISSION_GROUPS,
  RESOURCE_ACTIONS,
  ROLES,
  isAvailable,
  type Permission,
  type PermissionRole,
  type Permissions,
} from '../permissions';

const withPermission = (role: PermissionRole, permission: Permission, allowed: boolean) =>
  buildAbilityFor(role, 'all', { ...DEFAULT_PERMISSIONS[role], [permission]: allowed });

describe('permissions', () => {
  it('matches the backend, which enforces them', () => {
    expect(RESOURCE_ACTIONS).toEqual(backend.RESOURCE_ACTIONS);
    expect(DEFAULT_PERMISSIONS).toEqual(backend.DEFAULT_PERMISSIONS);
    ROLES.forEach((role) =>
      PERMISSIONS.forEach((key) => expect(isAvailable(role, key)).toBe(backend.isAvailable(role, key))),
    );
  });

  it('shows every resource on the page', () => {
    const shown = PERMISSION_GROUPS.flatMap(({ resources }) => resources.map(({ id }) => id));
    expect(shown.toSorted()).toEqual(Object.keys(RESOURCE_ACTIONS).toSorted());
  });

  it.each([
    ['Admin', 'accounts.read', 'user-list-page'],
    ['Teacher', 'accounts.read', 'user-list-page'],
    ['Teacher', 'accounts.read', 'view-user-page'],
    ['Teacher', 'teachers.read', 'view-user-page'],
    ['Teacher', 'students.create', 'add-student-page'],
    ['Teacher', 'calendar.read', 'calendar-page'],
    ['Teacher', 'students.update', 'student-edit-page'],
    ['Teacher', 'attendance.create', 'check-in-page'],
    ['Teacher', 'attendance.read', 'check-in-page'],
    ['Teacher', 'activities.read', 'activity-check-in-page'],
    ['Teacher', 'activities.read', 'summary-check-in-report-activity-page'],
    ['Teacher', 'goodness.create', 'record-goodness-page'],
    ['Teacher', 'badness.create', 'record-badness-page'],
    ['Teacher', 'visits.create', 'create-visit-student-page'],
    ['Teacher', 'teachers.read', 'teacher-list-pages'],
    ['Teacher', 'attendance.all', 'admin-report-check-in-page'],
    ['Teacher', 'history.read', 'system-history-page'],
    ['Admin', 'students.read', 'student-list-pages'],
    ['Admin', 'classrooms.read', 'settings-classroom-list-pages'],
    ['Admin', 'statistics.read', 'admin-statistics-page'],
    ['Admin', 'goodness.create', 'record-goodness-page'],
    ['Student', 'goodness.read', 'student-goodness-report'],
    ['Student', 'results.read', 'student-academic-performance-report'],
    ['Parent', 'students.read', 'student-list-pages'],
  ] as const)('%s: %s opens and closes %s', (role, permission, page) => {
    expect(withPermission(role, permission, true).can('read', page)).toBe(true);
    expect(withPermission(role, permission, true).can('manage', permission)).toBe(true);
    expect(withPermission(role, permission, false).can('read', page)).toBe(false);
    expect(withPermission(role, permission, false).can('manage', permission)).toBe(false);
  });

  it('keeps the permissions page for admins, whatever is granted', () => {
    const all = (allowed: boolean) => Object.fromEntries(PERMISSIONS.map((key) => [key, allowed])) as Permissions;
    ROLES.forEach((role) => {
      const canManage = buildAbilityFor(role, 'all', all(role !== 'Admin')).can('manage', 'settings-permissions-page');
      expect(canManage).toBe(role === 'Admin');
    });
  });

  it('opens the college org chart page to Admin, Executive, and Teacher only', () => {
    expect(buildAbilityFor('Admin', 'all').can('read', 'org-chart-page')).toBe(true);
    expect(buildAbilityFor('Executive', 'all').can('read', 'org-chart-page')).toBe(true);
    expect(buildAbilityFor('Teacher', 'all').can('read', 'org-chart-page')).toBe(true);
    expect(buildAbilityFor('Student', 'all').can('read', 'org-chart-page')).toBe(false);
    expect(buildAbilityFor('Parent', 'all').can('read', 'org-chart-page')).toBe(false);
  });
});
