import type { AnyAbility } from '@casl/ability';
import type { NavGroup, NavLink, NavSectionTitle, VerticalNavItemsType } from '@/@core/layouts/types';
import type { Actions } from '@/configs/acl';

type NavigationItem = NavLink | NavGroup | NavSectionTitle;

const canAccess = (ability: AnyAbility, item: NavLink | NavGroup | NavSectionTitle): boolean =>
  Boolean(item.action && item.subject && ability.can(item.action as Actions, item.subject));

const getDestinationKey = (path: string): string => {
  const [pathname, query] = path.split('?');
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return query ? `${normalizedPath}?${query}` : normalizedPath;
};

const filterItem = (
  item: NavLink | NavGroup,
  ability: AnyAbility,
  destinations: Set<string>,
): NavLink | NavGroup | null => {
  if ('children' in item && item.children) {
    if (!canAccess(ability, item)) return null;
    const children = item.children
      .map((child) => filterItem(child, ability, destinations))
      .filter((child): child is NavLink | NavGroup => child !== null);
    if (children.length === 0) return null;
    if (children.length === 1 && 'path' in children[0]) return children[0];
    return { ...item, children };
  }
  if (!canAccess(ability, item) || !('path' in item) || !item.path) return null;
  const destination = getDestinationKey(item.path);
  if (destinations.has(destination)) return null;
  destinations.add(destination);
  return item;
};

/** เมนูที่แสดงและค้นหาได้ต้องผ่าน ACL ชุดเดียวกัน พร้อมตัดหัวข้อว่างและปลายทางซ้ำ */
export const filterNavigationForAbility = (items: VerticalNavItemsType, ability: AnyAbility): VerticalNavItemsType => {
  const result: NavigationItem[] = [];
  let pendingSection: NavSectionTitle | null = null;
  const destinations = new Set<string>();

  for (const item of items) {
    if ('sectionTitle' in item) {
      if (!item.action || !item.subject || canAccess(ability, item)) pendingSection = item;
      continue;
    }

    const visibleItem = filterItem(item, ability, destinations);
    if (!visibleItem) continue;

    if ('pinnedToBottom' in visibleItem && visibleItem.pinnedToBottom) {
      result.push(visibleItem);
      continue;
    }

    if (pendingSection) result.push(pendingSection);
    pendingSection = null;
    result.push(visibleItem);
  }

  return result;
};
