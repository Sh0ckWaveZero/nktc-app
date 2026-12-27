import { ReactNode } from 'react';
import { createMongoAbility } from '@casl/ability';
import { fireEvent, render, screen } from '@testing-library/react';
import AccountOutline from 'mdi-material-ui/AccountOutline';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Settings } from '@/@core/context/settingsContext';
import type { VerticalNavItemsType } from '@/@core/layouts/types';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import themeConfig from '@/configs/themeConfig';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import Navigation from '../components/vertical/navigation';

const route = vi.hoisted(() => ({ pathname: '/home' }));

vi.mock('next/navigation', () => ({ usePathname: () => route.pathname }));
vi.mock('../components/vertical/navigation/VerticalNavHeader', () => ({ default: () => null }));
vi.mock('react-perfect-scrollbar', () => ({ default: ({ children }: { children: ReactNode }) => <>{children}</> }));

const baseSettings: Settings = {
  skin: 'default',
  mode: 'light',
  appBarBlur: true,
  direction: 'ltr',
  navCollapsed: false,
  themeColor: 'primary',
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: 1,
};
const ability = createMongoAbility([{ action: 'manage', subject: 'all' }]);
const permission = { action: 'read', subject: 'page' };

// UserLayout builds the items on every render, so each call must return new objects.
const createItems = (): VerticalNavItemsType => [
  { title: 'หน้าหลัก', path: '/home', ...permission },
  {
    title: 'ครู',
    icon: AccountOutline,
    children: [{ title: 'รายชื่อครู', path: '/teacher/list', ...permission }],
  },
  {
    title: 'นักเรียน',
    icon: AccountOutline,
    ...permission,
    children: [
      { title: 'รายชื่อนักเรียน', path: '/student/list', ...permission },
      {
        title: 'รายงานนักเรียน',
        ...permission,
        children: [{ title: 'รายวัน', path: '/student/report', ...permission }],
      },
      {
        title: 'คะแนนนักเรียน',
        ...permission,
        children: [{ title: 'รายเดือน', path: '/student/score', ...permission }],
      },
    ],
  },
];

interface NavState {
  navCollapsed?: boolean;
  navHover?: boolean;
  verticalNavToggleType?: Settings['verticalNavToggleType'];
}

const createNavigation = ({ navHover = false, ...settings }: NavState = {}) => (
  <AbilityContext.Provider value={ability}>
    <ThemeComponent settings={baseSettings}>
      <Navigation
        hidden={false}
        navWidth={themeConfig.navigationSize}
        navHover={navHover}
        navVisible={false}
        settings={{ ...baseSettings, ...settings }}
        collapsedNavWidth={themeConfig.collapsedNavigationSize}
        navigationBorderWidth={0}
        toggleNavVisibility={vi.fn()}
        setNavHover={vi.fn()}
        setNavVisible={vi.fn()}
        saveSettings={vi.fn()}
        verticalNavItems={createItems()}
      >
        {null}
      </Navigation>
    </ThemeComponent>
  </AbilityContext.Provider>
);

const groupOf = (title: string) => screen.getByText(title).closest('.nav-group') as HTMLElement;
const openGroups = () =>
  ['ครู', 'นักเรียน', 'รายงานนักเรียน', 'คะแนนนักเรียน'].filter((title) => {
    const toggleIcon = groupOf(title).querySelector('.menu-item-meta svg')!;

    return window.getComputedStyle(toggleIcon).transform === 'rotate(90deg)';
  });
const highlightedGroups = () =>
  ['ครู', 'นักเรียน', 'รายงานนักเรียน', 'คะแนนนักเรียน'].filter((title) =>
    groupOf(title).querySelector('.MuiListItemButton-root')?.classList.contains('Mui-selected'),
  );
const clickGroup = (title: string) => fireEvent.click(screen.getByText(title));

describe('vertical navigation groups', () => {
  beforeEach(() => {
    route.pathname = '/home';
  });

  it('opens every ancestor of the current page', () => {
    route.pathname = '/student/report';
    render(createNavigation());

    expect(openGroups()).toEqual(['นักเรียน', 'รายงานนักเรียน']);
    expect(highlightedGroups()).toEqual(['นักเรียน', 'รายงานนักเรียน']);
  });

  it('keeps the active group open while another group is opened and closed', () => {
    route.pathname = '/teacher/list';
    render(createNavigation());

    clickGroup('นักเรียน');
    expect(openGroups()).toEqual(['ครู', 'นักเรียน']);

    clickGroup('นักเรียน');
    expect(openGroups()).toEqual(['ครู']);
  });

  it('does not reopen a closed active group when another group is opened', () => {
    route.pathname = '/teacher/list';
    render(createNavigation());

    clickGroup('ครู');
    expect(openGroups()).toEqual([]);
    expect(highlightedGroups()).toEqual(['ครู']);

    clickGroup('นักเรียน');
    expect(openGroups()).toEqual(['นักเรียน']);
  });

  it('opens one nested group at a time and closes them with their parent', () => {
    render(createNavigation());

    clickGroup('นักเรียน');
    clickGroup('รายงานนักเรียน');
    expect(openGroups()).toEqual(['นักเรียน', 'รายงานนักเรียน']);

    clickGroup('คะแนนนักเรียน');
    expect(openGroups()).toEqual(['นักเรียน', 'คะแนนนักเรียน']);

    clickGroup('นักเรียน');
    expect(openGroups()).toEqual([]);
  });

  it('keeps open groups on an unrelated render and closes them on a page change', () => {
    route.pathname = '/teacher/list';
    const { rerender } = render(createNavigation());
    clickGroup('นักเรียน');

    rerender(createNavigation());
    expect(openGroups()).toEqual(['ครู', 'นักเรียน']);

    route.pathname = '/home';
    rerender(createNavigation());
    expect(openGroups()).toEqual([]);
    expect(highlightedGroups()).toEqual([]);
  });

  it('closes groups while collapsed and restores the active one on hover', () => {
    route.pathname = '/teacher/list';
    const { rerender } = render(createNavigation());
    clickGroup('นักเรียน');

    rerender(createNavigation({ navCollapsed: true }));
    expect(openGroups()).toEqual([]);
    expect(highlightedGroups()).toEqual(['ครู']);

    rerender(createNavigation({ navCollapsed: true, navHover: true }));
    expect(openGroups()).toEqual(['ครู']);

    clickGroup('นักเรียน');
    rerender(createNavigation({ navCollapsed: false, navHover: true }));
    expect(openGroups()).toEqual(['ครู', 'นักเรียน']);
  });

  it('restores the active group when the menu is expanded without hover', () => {
    route.pathname = '/teacher/list';
    const { rerender } = render(createNavigation({ navCollapsed: true }));
    expect(openGroups()).toEqual([]);

    route.pathname = '/student/list';
    rerender(createNavigation({ navCollapsed: true }));
    expect(openGroups()).toEqual([]);

    rerender(createNavigation());
    expect(openGroups()).toEqual(['นักเรียน']);
  });

  it('toggles groups independently in collapse mode', () => {
    render(createNavigation({ verticalNavToggleType: 'collapse' }));

    clickGroup('ครู');
    clickGroup('นักเรียน');
    expect(openGroups()).toEqual(['ครู', 'นักเรียน']);

    clickGroup('ครู');
    expect(openGroups()).toEqual(['นักเรียน']);
  });
});
