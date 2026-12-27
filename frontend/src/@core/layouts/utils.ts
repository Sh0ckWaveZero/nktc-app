// ** Types
import { NavGroup, NavLink, NavSectionTitle } from '@/@core/layouts/types';
import { NextRouter } from 'next/router';

/**
 * Check for URL queries as well for matching
 * Current URL & Item Path
 *
 * @param item
 * @param activeItem
 */
export const handleURLQueries = (router: NextRouter, path: string | undefined): boolean => {
  if (Object.keys(router.query).length && path) {
    const arr = Object.keys(router.query);

    return router.asPath.includes(path) && router.asPath.includes(router.query[arr[0]] as string) && path !== '/';
  }

  return false;
};

/**
 * Check if the given item has the given url
 * in one of its children
 *
 * @param item
 * @param currentURL
 */
export const hasActiveChild = (item: NavGroup, currentURL: string): boolean => {
  const { children } = item;

  if (!children) {
    return false;
  }

  for (const child of children) {
    if ((child as NavGroup).children) {
      if (hasActiveChild(child, currentURL)) {
        return true;
      }
    }
    const childPath = (child as NavLink).path;

    // Check if the child has a link and is active
    if (
      child &&
      childPath &&
      currentURL &&
      (childPath === currentURL || (currentURL.includes(childPath) && childPath !== '/'))
    ) {
      return true;
    }
  }

  return false;
};

const normalizePath = (path: string) => (path === '/' ? path : path.replace(/\/$/, ''));

/**
 * Check if a link points to the current page or to a page that contains it.
 * Only full path segments match, so /record/group is not inside /record/gro.
 */
export const isNavLinkActive = (path: string | undefined, pathname: string): boolean => {
  if (!path) return false;

  const currentPath = normalizePath(pathname);
  const linkPath = normalizePath(path);

  return currentPath === linkPath || (linkPath !== '/' && currentPath.startsWith(`${linkPath}/`));
};

/** React key of a menu item. The same title can appear twice, so the key also holds the path. */
export const getNavItemKey = (item: NavGroup | NavLink | NavSectionTitle): string => {
  if ('sectionTitle' in item) return `section:${item.sectionTitle}`;

  return `${item.title}:${'path' in item ? item.path : ''}`;
};
