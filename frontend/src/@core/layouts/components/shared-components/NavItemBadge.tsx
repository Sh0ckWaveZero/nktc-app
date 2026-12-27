import Chip from '@mui/material/Chip';

import type { NavLink } from '@/@core/layouts/types';

interface NavItemBadgeProps {
  item: Pick<NavLink, 'badgeContent' | 'badgeColor'>;
  ml?: number;
  mr?: number;
}

const NavItemBadge = ({ item, ml, mr }: NavItemBadgeProps) =>
  item.badgeContent ? (
    <Chip
      label={item.badgeContent}
      color={item.badgeColor || 'primary'}
      sx={{
        ml,
        mr,
        height: 20,
        fontWeight: 500,
        '& .MuiChip-label': { px: 1.5, textTransform: 'capitalize' },
      }}
    />
  ) : null;

export default NavItemBadge;
