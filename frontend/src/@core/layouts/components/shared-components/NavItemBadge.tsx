import StatusBadge from '@/@core/components/dashboard/StatusBadge';

import type { NavLink } from '@/@core/layouts/types';

interface NavItemBadgeProps {
  item: Pick<NavLink, 'badgeContent' | 'badgeColor'>;
  ml?: number;
  mr?: number;
}

const NavItemBadge = ({ item, ml, mr }: NavItemBadgeProps) =>
  item.badgeContent ? (
    <StatusBadge compact label={item.badgeContent} tone={item.badgeColor || 'primary'} ml={ml} mr={mr} />
  ) : null;

export default NavItemBadge;
