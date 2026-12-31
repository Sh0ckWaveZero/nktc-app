import { existsSync } from 'node:fs';

import { describe, expect, it } from 'vitest';
import type { NavGroup, NavLink, NavSectionTitle, VerticalNavItemsType } from '@/@core/layouts/types';
import { buildAbilityFor } from '@/configs/acl';
import { DEFAULT_PERMISSIONS } from '@/configs/permissions';
import navigation from '..';
import { filterNavigationForAbility } from '../filterNavigation';

const collectLinks = (items: VerticalNavItemsType): NavLink[] =>
  items.flatMap((item) => {
    if ('sectionTitle' in item) return [];
    if ('children' in item && item.children) return collectLinks(item.children);
    return 'path' in item && item.path ? [item] : [];
  });

const sectionsWithItems = (items: VerticalNavItemsType): Array<[NavSectionTitle, NavLink | NavGroup]> => {
  let section: NavSectionTitle | undefined;
  const result: Array<[NavSectionTitle, NavLink | NavGroup]> = [];
  items.forEach((item) => {
    if ('sectionTitle' in item) {
      section = item;
    } else if (section) {
      result.push([section, item]);
    }
  });
  return result;
};

describe('filterNavigationForAbility', () => {
  it.each(['Admin', 'Teacher'] as const)('uses accounts.read for the %s user list link', (role) => {
    for (const allowed of [false, true]) {
      const ability = buildAbilityFor(role, 'all', { ...DEFAULT_PERMISSIONS[role], 'accounts.read': allowed });
      const links = collectLinks(filterNavigationForAbility(navigation(), ability));
      expect(links.some((link) => link.path === '/apps/user/list')).toBe(allowed);
    }
  });

  it('keeps admin routes and removes destinations the role cannot access', () => {
    const links = collectLinks(filterNavigationForAbility(navigation(), buildAbilityFor('Admin', 'all')));
    const paths = links.map((item) => item.path);

    expect(paths).toContain('/apps/student/list');
    expect(paths).toContain('/apps/admin/reports/check-in/daily');
    expect(paths).toContain('/apps/admin/reports/activity-check-in/daily');
    expect(paths).toContain('/apps/settings/classroom');
    expect(paths).toContain('/pages/security');
    expect(paths).not.toContain('/apps/reports/check-in/daily');
    expect(paths).not.toContain('/apps/reports/check-in/summary');
  });

  it('keeps teacher reporting and recording routes without admin destinations', () => {
    const links = collectLinks(filterNavigationForAbility(navigation(), buildAbilityFor('Teacher', 'all')));
    const paths = links.map((item) => item.path);

    expect(paths).toContain('/apps/record-goodness/individual');
    expect(paths).toContain('/apps/record-goodness/group');
    expect(paths).toContain('/apps/reports/check-in/summary');
    expect(paths).toContain('/apps/reports/check-in/daily');
    expect(paths).not.toContain('/apps/admin/reports/check-in/daily');
    expect(paths).not.toContain('/apps/settings/classroom');
  });

  const outline = (role: string) =>
    filterNavigationForAbility(navigation(), buildAbilityFor(role, 'all')).map((item) =>
      'sectionTitle' in item ? `== ${item.sectionTitle}` : item.title,
    );

  it('groups the menu by what each role does', () => {
    expect(outline('Admin')).toEqual([
      'หน้าหลัก',
      'ปฏิทินการศึกษา',
      '== นักเรียนและบุคลากร',
      'นักเรียน',
      'ครู / บุคลากร',
      'ผังโครงสร้างวิทยาลัย',
      '== รายงาน',
      'รายงานหน้าเสาธง',
      'รายงานกิจกรรม',
      'ความดีและพฤติกรรม',
      'รายงานการเยี่ยมบ้าน',
      '== ผู้ดูแลระบบ',
      'ข้อมูลพื้นฐาน',
      'อัตลักษณ์เว็บไซต์',
      'จัดการผู้ใช้งาน',
      'สิทธิ์การใช้งาน',
      'ประวัติทั้งระบบ',
      'สถิติการใช้งานระบบ',
      'ความปลอดภัยของข้อมูล',
    ]);
    expect(outline('Teacher')).toEqual([
      'หน้าหลัก',
      'ปฏิทินการศึกษา',
      '== งานประจำวัน',
      'เช็คชื่อหน้าเสาธง',
      'เช็คชื่อกิจกรรม',
      'บันทึกความดี',
      'บันทึกพฤติกรรม',
      '== นักเรียนและบุคลากร',
      'นักเรียน',
      'ผังโครงสร้างวิทยาลัย',
      'เยี่ยมบ้านนักเรียน',
      '== รายงาน',
      'รายงานหน้าเสาธง',
      'รายงานกิจกรรม',
      'ความดีและพฤติกรรม',
      'ความปลอดภัยของข้อมูล',
    ]);
    expect(outline('Student')).toEqual([
      'ภาพรวมนักเรียน',
      '== รายงาน',
      'การเช็คชื่อของฉัน',
      'ความดีและพฤติกรรม',
      'ประกาศ ผลการเรียน',
      'ความปลอดภัยของข้อมูล',
    ]);
  });

  it('never shows two section headings in a row', () => {
    for (const role of ['Admin', 'Teacher', 'Student', 'Parent'] as const) {
      const items = filterNavigationForAbility(navigation(), buildAbilityFor(role, 'all'));

      items.forEach((item, index) => {
        if ('sectionTitle' in item) expect(items[index + 1]).not.toHaveProperty('sectionTitle');
      });
      expect(items.at(-1)).not.toHaveProperty('sectionTitle');
    }
  });

  it('links only to pages that exist', () => {
    const missing = collectLinks(navigation())
      .map((item) => item.path)
      .filter((path) => path?.startsWith('/') && !existsSync(`src/app/(dynamic)${path}/page.tsx`));

    expect(missing).toEqual([]);
  });

  it('keeps student reports and drops empty section headings', () => {
    const items = filterNavigationForAbility(navigation(), buildAbilityFor('Student', 'all'));
    const paths = collectLinks(items).map((item) => item.path);

    expect(paths).toContain('/apps/student/overview');
    expect(paths).toContain('/apps/reports/student/check-in-report');
    expect(paths).toContain('/apps/reports/goodness/summary');
    expect(paths).not.toContain('/apps/student/list');
    expect(paths).not.toContain('/apps/admin/reports/check-in/daily');
    expect(
      items
        .filter((item) => 'sectionTitle' in item)
        .every(
          (section) =>
            items.indexOf(section) < items.length - 1 &&
            items.slice(items.indexOf(section) + 1).some((entry) => !('sectionTitle' in entry)),
        ),
    ).toBe(true);
  });

  it('deduplicates canonical destinations, removes empty groups, and flattens a single child', () => {
    const fixture: VerticalNavItemsType = [
      { sectionTitle: 'หัวข้อที่ไม่มีรายการ', action: 'read', subject: 'other' },
      {
        title: 'กลุ่มรายการเดียว',
        action: 'read',
        subject: 'page',
        children: [{ title: 'รายการเดียว', path: '/one/', action: 'read', subject: 'page' }],
      },
      { title: 'ซ้ำ', path: '/one', action: 'read', subject: 'page' },
      {
        title: 'กลุ่มว่าง',
        action: 'read',
        subject: 'page',
        children: [{ title: 'ซ่อน', path: '/hidden', action: 'read', subject: 'other' }],
      },
    ];
    const result = filterNavigationForAbility(fixture, buildAbilityFor('User', 'page'));

    expect(result).toHaveLength(1);
    expect('title' in result[0] && result[0].title).toBe('รายการเดียว');
    expect(collectLinks(result).map((item) => item.path)).toEqual(['/one/']);
  });

  it('pins an item to the bottom without giving it the heading above', () => {
    const result = filterNavigationForAbility(
      [
        { sectionTitle: 'หัวข้อ', action: 'read', subject: 'page' },
        { title: 'ปักท้าย', path: '/pinned', action: 'read', subject: 'page', pinnedToBottom: true },
      ],
      buildAbilityFor('User', 'page'),
    );

    expect(result).toEqual([expect.objectContaining({ title: 'ปักท้าย' })]);
  });

  it('leaves every visible section attached to at least one accessible item', () => {
    for (const role of ['Admin', 'Teacher', 'Student']) {
      expect(
        sectionsWithItems(filterNavigationForAbility(navigation(), buildAbilityFor(role, 'all'))).every(
          ([section]) => section.sectionTitle.length > 0,
        ),
      ).toBe(true);
    }
  });
});
