import { ReactNode } from 'react';
import { createMongoAbility } from '@casl/ability';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Settings } from '@/@core/context/settingsContext';
import type { VerticalNavItemsType } from '@/@core/layouts/types';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import themeConfig from '@/configs/themeConfig';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import Navigation from '../components/vertical/navigation';
import { AccountOutline } from '@/@core/components/icon/lucide';

const route = vi.hoisted(() => ({ pathname: '/home' }));

vi.mock('next/navigation', () => ({ usePathname: () => route.pathname }));
vi.mock('../components/vertical/navigation/VerticalNavHeader', () => ({ default: () => null }));
vi.mock('react-perfect-scrollbar', () => ({ default: ({ children }: { children: ReactNode }) => <>{children}</> }));

const baseSettings: Settings = {
  skin: 'default',
  mode: 'light',
  modePreference: 'light',
  fontFamily: 'system',
  colorPreset: 'blue',
  cornerRadius: 'medium',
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
    {
      title: 'จัดการข้อมูลนักเรียนและติดตามผลการเรียนประจำปีการศึกษา',
      icon: AccountOutline,
      ...permission,
      children: [
        { title: 'รายงานสรุปผลการเรียนรายบุคคลแยกตามปีการศึกษา', path: '/student/annual-report', ...permission },
      ],
    },
];

interface NavState {
  navCollapsed?: boolean;
  navHover?: boolean;
  navVisible?: boolean;
  mode?: Settings['mode'];
  verticalNavToggleType?: Settings['verticalNavToggleType'];
}

const createNavigation = ({ navHover = false, navVisible = false, mode = baseSettings.mode, ...settings }: NavState = {}) => (
  <AbilityContext.Provider value={ability}>
    <ThemeComponent settings={{ ...baseSettings, mode }}>
      <Navigation
        hidden={false}
        navWidth={themeConfig.navigationSize}
        navHover={navHover}
        navVisible={navVisible}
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

const openGroups = () =>
  ['ครู', 'นักเรียน', 'รายงานนักเรียน', 'คะแนนนักเรียน'].filter(
    (title) => screen.queryByRole('button', { name: title })?.getAttribute('aria-expanded') === 'true',
  );
const highlightedGroups = () =>
  ['ครู', 'นักเรียน', 'รายงานนักเรียน', 'คะแนนนักเรียน'].filter((title) =>
    screen.queryByRole('button', { name: title })?.classList.contains('Mui-selected'),
  );
const clickGroup = (title: string) => fireEvent.click(screen.getByRole('button', { name: title }));
const normalizeCssColor = (color: string) => {
  const value = color.trim().toLowerCase().replaceAll(' ', '');
  const hex = value.match(/^#([\da-f]{3}|[\da-f]{6})$/);
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join('') : hex[1];
    const channels = digits.match(/[\da-f]{2}/g)!.map((channel) => Number.parseInt(channel, 16));
    return `rgb(${channels.join(',')})`;
  }
  return value.replace(/^rgba\(([^,]+),([^,]+),([^,]+),1(?:\.0+)?\)$/, 'rgb($1,$2,$3)');
};

describe('vertical navigation groups', () => {
  beforeEach(() => {
    route.pathname = '/home';
  });

  it('opens every ancestor of the current page', () => {
    route.pathname = '/student/report';
    render(createNavigation());

    expect(openGroups()).toEqual(['นักเรียน', 'รายงานนักเรียน']);
  });

  it('highlights the group of the current page only while it is closed', () => {
    route.pathname = '/teacher/list';
    render(createNavigation());

    expect(highlightedGroups()).toEqual([]);
    clickGroup('ครู');
    expect(highlightedGroups()).toEqual(['ครู']);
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

  it('renders collapsed groups as compact accessible controls and opens their child flyout', async () => {
    route.pathname = '/teacher/list';
    render(createNavigation({ navCollapsed: true }));

    const groupButton = screen.getByRole('button', { name: 'นักเรียน' });
    expect(groupButton).toHaveStyle({ width: '40px', minHeight: '40px' });
    expect(groupButton).not.toHaveTextContent('นักเรียน');
    expect(screen.queryByRole('link', { name: 'รายชื่อนักเรียน' })).not.toBeInTheDocument();

    fireEvent.mouseEnter(groupButton);
    expect(await screen.findByRole('menu')).toHaveTextContent('รายชื่อนักเรียน');
    expect(screen.getByRole('link', { name: 'รายชื่อนักเรียน' })).toBeInTheDocument();
    expect(groupButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps very long Thai group titles from increasing a collapsed rail row height', () => {
    render(createNavigation({ navCollapsed: true }));
    const longTitle = 'จัดการข้อมูลนักเรียนและติดตามผลการเรียนประจำปีการศึกษา';
    const groupButton = screen.getByRole('button', { name: longTitle });

    expect(groupButton).toHaveStyle({ width: '40px', minHeight: '40px' });
    expect(groupButton).not.toHaveTextContent(longTitle);
  });

  it('opens the collapsed group flyout from keyboard and returns focus after Escape', () => {
    render(createNavigation({ navCollapsed: true }));
    const groupButton = screen.getByRole('button', { name: 'นักเรียน' });
    groupButton.focus();
    fireEvent.keyDown(groupButton, { key: 'ArrowRight' });

    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(groupButton).toHaveFocus();
  });

  it('closes a collapsed group flyout after outside click and route change', async () => {
    const { rerender } = render(createNavigation({ navCollapsed: true }));
    const groupButton = screen.getByRole('button', { name: 'นักเรียน' });

    fireEvent.click(groupButton);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.click(document.body);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());

    fireEvent.click(groupButton);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    route.pathname = '/student/list';
    rerender(createNavigation({ navCollapsed: true }));
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it.each(['light', 'dark'] as const)('shows readable tooltips on hover and focus in %s mode', async (mode) => {
    render(createNavigation({ navCollapsed: true, mode }));
    const homeLink = screen.getByRole('link', { name: 'หน้าหลัก' });

    fireEvent.mouseOver(homeLink);
    const hoverTooltip = await screen.findByRole('tooltip');
    expect(hoverTooltip).toHaveTextContent('หน้าหลัก');
    const hoverColor = normalizeCssColor(window.getComputedStyle(hoverTooltip.querySelector('.MuiTooltip-tooltip')!).color);
    expect(hoverColor).toBe('rgb(255,255,255)');

    fireEvent.mouseOut(homeLink);
    fireEvent.focus(homeLink);
    const focusTooltip = await screen.findByRole('tooltip');
    expect(focusTooltip).toHaveTextContent('หน้าหลัก');
    const focusColor = normalizeCssColor(window.getComputedStyle(focusTooltip.querySelector('.MuiTooltip-tooltip')!).color);
    expect(focusColor).toBe('rgb(255,255,255)');
  });

  it('keeps the mobile drawer fully expanded when navigation is collapsed in settings', () => {
    render(createNavigation({ navCollapsed: true, navVisible: true }));

    expect(screen.getByRole('link', { name: 'หน้าหลัก' })).toHaveTextContent('หน้าหลัก');
    expect(screen.getByRole('button', { name: 'นักเรียน' })).toHaveTextContent('นักเรียน');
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
