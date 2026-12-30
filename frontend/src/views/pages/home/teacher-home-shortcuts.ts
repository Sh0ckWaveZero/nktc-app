import type { AnyAbility } from '@casl/ability';

interface Shortcut {
  id: string;
  title: string;
  path: string;
  subject: string;
}

export interface ShortcutGroup {
  id: string;
  title: string;
  items: Shortcut[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    id: 'record',
    title: 'บันทึก',
    items: [
      {
        id: 'activity-check-in',
        title: 'เช็คชื่อกิจกรรม',
        path: '/apps/reports/activity-check-in',
        subject: 'activity-check-in-page',
      },
      {
        id: 'goodness-individual',
        title: 'ความดี รายบุคคล',
        path: '/apps/record-goodness/individual',
        subject: 'record-goodness-page',
      },
      {
        id: 'goodness-group',
        title: 'ความดี รายกลุ่ม',
        path: '/apps/record-goodness/group',
        subject: 'record-goodness-page',
      },
      {
        id: 'badness-individual',
        title: 'พฤติกรรมไม่เหมาะสม รายบุคคล',
        path: '/apps/record-badness/individual',
        subject: 'record-badness-page',
      },
      {
        id: 'badness-group',
        title: 'พฤติกรรมไม่เหมาะสม รายกลุ่ม',
        path: '/apps/record-badness/group',
        subject: 'record-badness-page',
      },
    ],
  },
  {
    id: 'check-in-report',
    title: 'รายงานการเช็คชื่อ',
    items: [
      {
        id: 'check-in-daily',
        title: 'เสาธง รายวัน',
        path: '/apps/reports/check-in/daily',
        subject: 'report-check-in-daily-page',
      },
      {
        id: 'check-in-summary',
        title: 'เสาธง สรุป',
        path: '/apps/reports/check-in/summary',
        subject: 'report-check-in-page',
      },
      {
        id: 'activity-daily',
        title: 'กิจกรรม รายวัน',
        path: '/apps/reports/activity-check-in/daily',
        subject: 'daily-check-in-report-activity-page',
      },
      {
        id: 'activity-summary',
        title: 'กิจกรรม สรุป',
        path: '/apps/reports/activity-check-in/summary',
        subject: 'summary-check-in-report-activity-page',
      },
    ],
  },
  {
    id: 'behavior-report',
    title: 'รายงานความประพฤติ',
    items: [
      {
        id: 'goodness-all',
        title: 'ความดีทั้งหมด',
        path: '/apps/reports/goodness/all',
        subject: 'report-goodness-page',
      },
      {
        id: 'goodness-rank',
        title: 'อันดับคะแนนความดี',
        path: '/apps/reports/goodness/summary',
        subject: 'student-goodness-summary-report',
      },
      {
        id: 'badness-all',
        title: 'พฤติกรรมไม่เหมาะสมทั้งหมด',
        path: '/apps/reports/badness/all',
        subject: 'report-badness-page',
      },
      {
        id: 'badness-rank',
        title: 'อันดับคะแนนพฤติกรรมไม่เหมาะสม',
        path: '/apps/reports/badness/summary',
        subject: 'student-badness-summary-report',
      },
    ],
  },
];

/** Shortcut groups holding only the pages the user may read; empty groups are dropped. */
export const getReadableShortcutGroups = (ability: AnyAbility) =>
  SHORTCUT_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => ability.can('read', item.subject)),
  })).filter((group) => group.items.length > 0);
