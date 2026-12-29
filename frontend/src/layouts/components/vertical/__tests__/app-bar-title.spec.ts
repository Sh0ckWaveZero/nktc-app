import { describe, expect, it } from 'vitest';

import { getAppBarTitle } from '../app-bar-title';

describe('getAppBarTitle', () => {
  it('returns the home title for the root path', () => {
    expect(getAppBarTitle('/')).toBe('หน้าหลัก');
  });

  it('matches the navigation title of a menu route with a trailing slash', () => {
    expect(getAppBarTitle('/apps/student/list/')).toBe('นักเรียน');
  });

  it('uses the explicit route title over the navigation entry', () => {
    expect(getAppBarTitle('/apps/visit/sdq/')).toBe('ประเมิน SDQ');
  });

  it('keeps classroom title aligned with department and program settings', () => {
    expect(getAppBarTitle('/apps/settings/classroom/')).toBe('ห้องเรียน');
  });

  it('never shows a record id for record routes', () => {
    const recordId = 'cmb3or3dy008nhhjzh9tg5pjx';
    const titles = [
      getAppBarTitle(`/apps/student/view/${recordId}/`),
      getAppBarTitle('/apps/student/edit/abc123'),
      getAppBarTitle('/apps/user/view/x/'),
    ];

    expect(titles).toEqual(['ข้อมูลนักเรียน', 'แก้ไขข้อมูลนักเรียน', 'ข้อมูลผู้ใช้']);
    for (const title of titles) {
      expect(title).not.toContain(recordId);
    }
  });

  it('shows only the child menu title', () => {
    expect(getAppBarTitle('/apps/visit/list/')).toBe('บันทึกเยี่ยมบ้าน');
    expect(getAppBarTitle('/apps/record-goodness/individual/')).toBe('รายบุคคล');
  });

  it('shows only the settings child title', () => {
    expect(getAppBarTitle('/apps/settings/program/')).toBe('สาขาวิชา');
  });

  it('keeps the plain title for a top-level route under a section header', () => {
    expect(getAppBarTitle('/apps/teacher/list/')).toBe('ครู / บุคลากร');
  });

  it('returns undefined for an unknown route', () => {
    expect(getAppBarTitle('/apps/nothing/here/')).toBeUndefined();
  });
});
