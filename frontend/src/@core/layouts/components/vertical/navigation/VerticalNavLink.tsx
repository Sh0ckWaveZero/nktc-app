// ** React Imports
import { ElementType } from 'react';

// ** Navigation Components
import NavMenuText from './NavMenuText';

// ** Next Imports
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// ** MUI Imports
import ListItem from '@mui/material/ListItem';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemButton, { ListItemButtonProps } from '@mui/material/ListItemButton';
import Icon from '@/@core/components/icon';

// ** Configs Import
import themeConfig from '@/configs/themeConfig';

// ** Types
import { NavLink, NavGroup } from '@/@core/layouts/types';
import { Settings } from '@/@core/context/settingsContext';

// ** Custom Components Imports
import CanViewNavLink from '@/layouts/components/acl/CanViewNavLink';
import NavItemBadge from '@/@core/layouts/components/shared-components/NavItemBadge';

// ** Utils & Styles
import { isNavLinkActive } from '@/@core/layouts/utils';
import { getNavRowPadding } from './nav-styles';

interface Props {
  parent?: boolean;
  item: NavLink;
  navHover?: boolean;
  settings: Settings;
  navVisible?: boolean;
  collapsedNavWidth: number;
  navigationBorderWidth: number;
  toggleNavVisibility: () => void;
  isSubToSub?: NavGroup | undefined;
}

// ** Styled Components
const MenuNavLink = styled(ListItemButton)<
  ListItemButtonProps & {
    component?: ElementType;
    href?: string;
  }
>(({ theme }) => ({
  width: '100%',
  borderTopRightRadius: 100,
  borderBottomRightRadius: 100,
  color: theme.palette.text.primary,
  transition: 'padding-left .25s ease-in-out',
  '&.active': {
    '&, &:hover': {
      boxShadow: theme.shadows[3],
      backgroundImage: `linear-gradient(98deg, ${theme.palette.customColors.primaryGradient}, ${theme.palette.primary.main} 94%)`,
    },
    '& .nav-text-inner, & .MuiListItemIcon-root': {
      color: `${theme.palette.primary.contrastText} !important`,
    },
  },
  '& .nav-text-inner': {
    display: 'inline-block',
    whiteSpace: 'nowrap',
    transform: 'translateX(0)',
    transition: 'transform 1.5s ease-in-out',
  },
  '&:hover .nav-text-inner': {
    transform: 'translateX(var(--nav-scroll-dist, 0px))',
  },
}));

const MenuItemTextMetaWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  justifyContent: 'space-between',
  transition: 'opacity .25s ease-in-out',
  ...(themeConfig.menuTextTruncate && { overflow: 'hidden' }),
}));

interface VerticalNavLinkIconProps {
  icon: NavLink['icon'];
  isRail: boolean;
  hasParent: boolean;
}

const VerticalNavLinkIcon = ({ icon, isRail, hasParent }: VerticalNavLinkIconProps) => (
  <ListItemIcon
    sx={{
      color: 'text.primary',
      transition: 'margin .25s ease-in-out',
      ...(isRail ? { mr: 0 } : { mr: 2.5 }),
      ...(hasParent ? { ml: 1.25, mr: 3.75 } : {}), // This line should be after the isRail condition for proper styling
      '& svg': {
        fontSize: hasParent ? '0.875rem' : '1.5rem',
      },
    }}
  >
    <Icon icon={icon as string} />
  </ListItemIcon>
);

const VerticalNavLink = ({
  item,
  parent,
  navHover,
  settings,
  navVisible,
  isSubToSub,
  collapsedNavWidth,
  toggleNavVisibility,
  navigationBorderWidth,
}: Props) => {
  // ** Hooks
  const pathname = usePathname();

  // ** Vars
  const { navCollapsed } = settings;

  const icon = parent && !item.icon ? themeConfig.navSubItemIcon : item.icon;

  const isRail = Boolean(navCollapsed && !navHover);

  return (
    <CanViewNavLink navLink={item}>
      <ListItem
        disablePadding
        className='nav-link'
        sx={{
          mt: 1.5,
          px: '0 !important',
          pointerEvents: item.disabled ? 'none' : 'auto',
          opacity: item.disabled ? 0.5 : 1,
        }}
      >
        <MenuNavLink
          component={Link}
          href={item.path === undefined ? '/' : item.path}
          {...(item.openInNewTab ? { target: '_blank' } : {})}
          {...(item.disabled && { tabIndex: -1 })}
          className={isNavLinkActive(item.path, pathname) ? 'active' : ''}
          onClick={(e) => {
            if (item.path === undefined) {
              e.preventDefault();
              e.stopPropagation();
            }
            if (navVisible) {
              toggleNavVisibility();
            }
          }}
          sx={{
            py: 2.25,
            ...(item.disabled ? { pointerEvents: 'none' } : { cursor: 'pointer' }),
            ...getNavRowPadding(isRail, collapsedNavWidth, navigationBorderWidth),
          }}
        >
          {isSubToSub ? null : <VerticalNavLinkIcon icon={icon} isRail={isRail} hasParent={!!parent} />}

          <MenuItemTextMetaWrapper
            sx={{
              ...(isSubToSub ? { ml: 9 } : {}),
              opacity: isRail ? 0 : 1,
            }}
          >
            <NavMenuText text={item.title} collapsed={isRail} />
            <NavItemBadge item={item} />
          </MenuItemTextMetaWrapper>
        </MenuNavLink>
      </ListItem>
    </CanViewNavLink>
  );
};

export default VerticalNavLink;
