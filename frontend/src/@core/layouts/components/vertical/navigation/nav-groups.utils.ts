import type { NavGroup, NavLink, VerticalNavItemsType } from '@/@core/layouts/types';
import { hasActiveChild } from '@/@core/layouts/utils';

const isNavGroup = (item: VerticalNavItemsType[number]): item is NavGroup => 'children' in item && !!item.children;

/** Titles of every group, at any depth, that contains the current page. */
export const getActiveGroupTitles = (items: VerticalNavItemsType, currentURL: string): string[] =>
  items.filter(isNavGroup).flatMap((group) => {
    const nestedTitles = getActiveGroupTitles(group.children ?? [], currentURL);

    return hasActiveChild(group, currentURL) ? [group.title, ...nestedTitles] : nestedTitles;
  });

/** Titles to close under a group. A child that contains the current page stays as it is, with everything inside it. */
const getClosableTitles = (children: (NavGroup | NavLink)[], activeTitles: Set<string>): string[] =>
  children.flatMap((child) => {
    if (activeTitles.has(child.title)) return [];

    return [child.title, ...(isNavGroup(child) ? getClosableTitles(child.children ?? [], activeTitles) : [])];
  });

interface ToggleGroupParams {
  item: NavGroup;
  parent?: NavGroup;
  openGroups: string[];
  activeGroups: string[];
}

const withoutTitles = (openGroups: string[], titles: string[]) => {
  const closedTitles = new Set(titles);

  return openGroups.filter((title) => !closedTitles.has(title));
};

/** Opens or closes one group and leaves the others alone. */
export const toggleGroup = ({ item, openGroups }: Pick<ToggleGroupParams, 'item' | 'openGroups'>): string[] =>
  openGroups.includes(item.title) ? withoutTitles(openGroups, [item.title]) : [...openGroups, item.title];

/** Opens or closes one group and closes its siblings, except the ones that contain the current page. */
export const toggleAccordionGroup = ({ item, parent, openGroups, activeGroups }: ToggleGroupParams): string[] => {
  const activeTitles = new Set(activeGroups);

  if (openGroups.includes(item.title)) {
    return withoutTitles(openGroups, [item.title, ...getClosableTitles(item.children ?? [], activeTitles)]);
  }

  if (parent) {
    return [...withoutTitles(openGroups, getClosableTitles(parent.children ?? [], activeTitles)), item.title];
  }

  // An active group the user has closed must not open again with another group.
  const openTitles = new Set(openGroups);
  const keptGroups = activeGroups.every((title) => openTitles.has(title)) ? activeGroups : [];

  return [...new Set([...keptGroups, item.title])];
};

interface SyncOpenGroupsParams {
  isPageChanged: boolean;
  navCollapsed: boolean;
  navHover: boolean;
  openGroups: string[];
  activeGroups: string[];
}

/** Open groups after the page changes, or after the menu is collapsed, expanded or hovered. */
export const syncOpenGroups = ({
  isPageChanged,
  navCollapsed,
  navHover,
  openGroups,
  activeGroups,
}: SyncOpenGroupsParams): string[] => {
  if (navCollapsed && !navHover) return [];
  if (isPageChanged || navCollapsed || openGroups.length === 0) return activeGroups;

  return openGroups;
};
