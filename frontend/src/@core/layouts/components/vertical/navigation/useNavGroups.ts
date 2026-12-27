import { useState } from 'react';

import type { VerticalNavItemsType } from '@/@core/layouts/types';

import { getActiveGroupTitles, syncOpenGroups } from './nav-groups.utils';

interface UseNavGroupsOptions {
  items: VerticalNavItemsType;
  pathname: string;
  navCollapsed: boolean;
  navHover: boolean;
}

/** Tracks the open groups of the vertical menu. The state lives above the groups because they open and close each other. */
export const useNavGroups = ({ items, pathname, navCollapsed, navHover }: UseNavGroupsOptions) => {
  const activeGroups = getActiveGroupTitles(items, pathname);
  // The items are rebuilt on every render, so compare their content and not the array.
  const page = [pathname, ...activeGroups].join('\n');

  const [openGroups, setOpenGroups] = useState<string[]>(() => (navCollapsed && !navHover ? [] : activeGroups));
  const [synced, setSynced] = useState({ page, navCollapsed, navHover });

  if (synced.page !== page || synced.navCollapsed !== navCollapsed || synced.navHover !== navHover) {
    setSynced({ page, navCollapsed, navHover });
    setOpenGroups(
      syncOpenGroups({ isPageChanged: synced.page !== page, navCollapsed, navHover, openGroups, activeGroups }),
    );
  }

  return { activeGroups, openGroups, setOpenGroups };
};
