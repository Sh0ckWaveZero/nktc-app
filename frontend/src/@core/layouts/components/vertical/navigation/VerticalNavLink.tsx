// ** React Imports
import { ElementType } from 'react';

// ** Navigation Components
import NavMenuText from './NavMenuText';
import Translations from '@/layouts/components/Translations';

// ** Next Imports
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// ** MUI Imports
import ListItem from '@mui/material/ListItem';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemButton, { ListItemButtonProps } from '@mui/material/ListItemButton';
import Tooltip from '@mui/material/Tooltip';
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
import { getActiveRowColor, getNavRowPadding } from './nav-styles';
import { MOTION_TRANSITION } from '@/@core/theme/tokens';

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
  borderRadius: 'var(--shape-control, 6px)',
  color: theme.palette.text.primary,
  transition: `padding-left ${MOTION_TRANSITION.surface}, background-color ${MOTION_TRANSITION.control}, color ${MOTION_TRANSITION.control}`,
  '&.active': {
    '&, &:hover': {
      boxShadow: 'none',
      backgroundColor: getActiveRowColor(theme),
    },
    '& .nav-text-inner': { fontWeight: theme.typography.fontWeightMedium },
  },
  '& .nav-text-inner': {
    display: 'block',
    whiteSpace: 'normal',
    overflowWrap: 'anywhere',
    lineHeight: 1.35,
  },
}));

const MenuItemTextMetaWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  justifyContent: 'space-between',
  transition: `opacity ${MOTION_TRANSITION.surface}`,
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
      transition: `margin ${MOTION_TRANSITION.surface}`,
      minWidth: 0,
      justifyContent: 'center',
      ...(isRail ? { mr: 0 } : { mr: 2.5 }),
      ...(hasParent ? { ml: 1.25, mr: 3.75 } : {}), // This line should be after the isRail condition for proper styling
      '& svg': {
        fontSize: hasParent ? '1rem' : '1.125rem',
      },
    }}
  >
    <Icon icon={icon as string} />
  </ListItemIcon>
);

const RAIL_LINK_SX = {
  p: 0,
  width: '40px !important',
  minWidth: 40,
  maxWidth: 40,
  height: 40,
  minHeight: 40,
  mx: 'auto',
  justifyContent: 'center',
};

interface VerticalNavLinkContentProps {
  item: NavLink;
  isRail: boolean;
  hasParent: boolean;
  isSubToSub: boolean;
}

const VerticalNavLinkContent = ({ item, isRail, hasParent, isSubToSub }: VerticalNavLinkContentProps) => (
  <>
    {!isSubToSub && (
      <VerticalNavLinkIcon
        icon={hasParent && !item.icon ? themeConfig.navSubItemIcon : item.icon}
        isRail={isRail}
        hasParent={hasParent}
      />
    )}
    {!isRail && (
      <MenuItemTextMetaWrapper sx={isSubToSub ? { ml: 9 } : undefined}>
        <NavMenuText text={item.title} collapsed={false} />
        <NavItemBadge item={item} />
      </MenuItemTextMetaWrapper>
    )}
  </>
);

const VerticalNavLink = ({
  item,
  parent,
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

  const isRail = Boolean(navCollapsed && !navVisible);
  const isActive = isNavLinkActive(item.path, pathname);

  return (
    <CanViewNavLink navLink={item}>
      <ListItem
        disablePadding
        className='nav-link'
        sx={{
          mt: 0.5,
          px: '1 !important',
          pointerEvents: item.disabled ? 'none' : 'auto',
          opacity: item.disabled ? 0.5 : 1,
        }}
      >
        <Tooltip
          title={isRail ? <Translations text={item.title} /> : undefined}
          placement='right'
          enterDelay={250}
          arrow
          disableInteractive={false}
          slotProps={{
            tooltip: { sx: { color: 'common.white', bgcolor: 'grey.900' } },
            arrow: { sx: { color: 'grey.900' } },
          }}
        >
          <MenuNavLink
            component={Link}
            href={item.path === undefined ? '/' : item.path}
            {...(item.openInNewTab ? { target: '_blank' } : {})}
            aria-label={item.title}
            {...(item.disabled && { tabIndex: -1 })}
            className={isActive ? 'active' : ''}
            aria-current={isActive ? 'page' : undefined}
            onClick={(e) => {
              if (item.path === undefined) {
                e.preventDefault();
                e.stopPropagation();
              }
              if (navVisible) toggleNavVisibility();
            }}
            sx={{
              ...(isRail ? RAIL_LINK_SX : { py: 1, minHeight: 36 }),
              ...(item.disabled ? { pointerEvents: 'none' } : { cursor: 'pointer' }),
              ...getNavRowPadding(isRail, collapsedNavWidth, navigationBorderWidth),
            }}
          >
            <VerticalNavLinkContent item={item} isRail={isRail} hasParent={!!parent} isSubToSub={!!isSubToSub} />
          </MenuNavLink>
        </Tooltip>
      </ListItem>
    </CanViewNavLink>
  );
};

export default VerticalNavLink;
