import type { AppAbility } from '@/configs/acl';

interface Shortcut {
  id: string;
  title: string;
  path: string;
  subject: string;
}

export interface ShortcutGroup {
  id: string;
  title: string;
  needsClassroom?: boolean;
  items: Shortcut[];
}

export interface RecordAction {
  id: 'activity' | 'goodness' | 'badness';
  title: string;
  subject: string;
  links: { id: string; label: string; path: string; needsClassroom?: boolean }[];
}

const RECORD_ACTIONS: RecordAction[] = [
  {
    id: 'activity',
    title: 'เช็คชื่อกิจกรรม',
    subject: 'activity-check-in-page',
    links: [
      { id: 'activity-check-in', label: 'เริ่มเช็คชื่อ', path: '/apps/reports/activity-check-in', needsClassroom: true },
    ],
  },
  {
    id: 'goodness',
    title: 'บันทึกความดี',
    subject: 'record-goodness-page',
    links: [
      { id: 'goodness-individual', label: 'รายบุคคล', path: '/apps/record-goodness/individual', needsClassroom: true },
      { id: 'goodness-group', label: 'รายกลุ่ม', path: '/apps/record-goodness/group' },
    ],
  },
  {
    id: 'badness',
    title: 'บันทึกพฤติกรรมไม่เหมาะสม',
    subject: 'record-badness-page',
    links: [
      { id: 'badness-individual', label: 'รายบุคคล', path: '/apps/record-badness/individual', needsClassroom: true },
      { id: 'badness-group', label: 'รายกลุ่ม', path: '/apps/record-badness/group' },
    ],
  },
];

/** Record actions the user may open, without the pages that do nothing for a teacher who advises no classroom. */
export const getRecordActions = (ability: AppAbility, hasClassroom: boolean) =>
  RECORD_ACTIONS.filter((action) => ability.can('read', action.subject))
    .map((action) => ({
      ...action,
      links: action.links.filter((link) => hasClassroom || !link.needsClassroom),
    }))
    .filter((action) => action.links.length > 0);

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    id: 'check-in-report',
    title: 'รายงานการเช็คชื่อ',
    needsClassroom: true,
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

/** Shortcut groups holding only the pages the user may read and use; empty groups are dropped. */
export const getReadableShortcutGroups = (ability: AppAbility, hasClassroom: boolean) =>
  SHORTCUT_GROUPS.filter((group) => hasClassroom || !group.needsClassroom)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => ability.can('read', item.subject)),
    }))
    .filter((group) => group.items.length > 0);
