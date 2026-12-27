'use client';

// ** MUI Imports
import Collapse from '@mui/material/Collapse';
import ListItem from '@mui/material/ListItem';
import Box, { BoxProps } from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import { styled, useTheme } from '@mui/material/styles';
import ListItemButton from '@mui/material/ListItemButton';

// ** Third Party Imports
import clsx from 'clsx';

// ** Icons Imports
import ChevronLeft from 'mdi-material-ui/ChevronLeft';
import ChevronRight from 'mdi-material-ui/ChevronRight';

// ** Configs Import
import themeConfig from '@/configs/themeConfig';

// ** Utils & Styles
import { toggleAccordionGroup, toggleGroup } from './nav-groups.utils';
import { getGroupButtonColors, getGroupToggleColor, getNavRowPadding } from './nav-styles';

// ** Types
import { NavGroup } from '@/@core/layouts/types';
import { Settings } from '@/@core/context/settingsContext';

// ** Custom Components Imports
import VerticalNavItems from './VerticalNavItems';
import UserIcon from '@/layouts/components/UserIcon';
import NavMenuText from './NavMenuText';
import CanViewNavGroup from '@/layouts/components/acl/CanViewNavGroup';
import NavItemBadge from '@/@core/layouts/components/shared-components/NavItemBadge';

interface Props {
  item: NavGroup;
  navHover: boolean;
  parent?: NavGroup;
  settings: Settings;
  navVisible?: boolean;
  groupActive: string[];
  collapsedNavWidth: number;
  currentActiveGroup: string[];
  navigationBorderWidth: number;
  isSubToSub?: NavGroup | undefined;
  saveSettings: (values: Settings) => void;
  setGroupActive: (values: string[]) => void;
}

const MenuItemTextWrapper = styled(Box)<BoxProps>(() => ({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  transition: 'opacity .25s ease-in-out',
  ...(themeConfig.menuTextTruncate && { overflow: 'hidden' }),
}));

const MenuGroupToggleRightIcon = styled(ChevronRight)(({ theme }) => ({
  color: theme.palette.text.primary,
  transition: 'transform .25s ease-in-out',
}));

const MenuGroupToggleLeftIcon = styled(ChevronLeft)(({ theme }) => ({
  color: theme.palette.text.primary,
  transition: 'transform .25s ease-in-out',
}));

interface VerticalNavGroupIconProps {
  icon: NavGroup['icon'];
  isRail: boolean;
  hasParent: boolean;
}

const VerticalNavGroupIcon = ({ icon, isRail, hasParent }: VerticalNavGroupIconProps) => (
  <ListItemIcon
    sx={{
      color: 'text.primary',
      transition: 'margin .25s ease-in-out',
      ...(isRail ? { mr: 0 } : { mr: 2.5 }),
      ...(hasParent ? { ml: 1.25, mr: 3.75 } : {}), // This line should be after the isRail condition for proper styling
    }}
  >
    <UserIcon
      icon={icon}
      componentType='vertical-menu'
      iconProps={{
        sx: { ...(hasParent ? { fontSize: '0.875rem' } : {}) },
      }}
    />
  </ListItemIcon>
);

interface VerticalNavGroupToggleIconProps {
  isOpen: boolean;
  skin: Settings['skin'];
  direction: Settings['direction'];
}

const VerticalNavGroupToggleIcon = ({ isOpen, skin, direction }: VerticalNavGroupToggleIconProps) => {
  const theme = useTheme();
  const isLtr = direction === 'ltr';
  const ToggleIcon = isLtr ? MenuGroupToggleRightIcon : MenuGroupToggleLeftIcon;

  return (
    <ToggleIcon
      sx={{
        ...getGroupToggleColor(theme, skin),
        ...(isOpen ? { transform: isLtr ? 'rotate(90deg)' : 'rotate(-90deg)' } : {}),
      }}
    />
  );
};

const VerticalNavGroup = (props: Props) => {
  // ** Props
  const {
    item,
    parent,
    settings,
    navHover,
    navVisible,
    isSubToSub,
    groupActive,
    setGroupActive,
    collapsedNavWidth,
    currentActiveGroup,
    navigationBorderWidth,
  } = props;

  // ** Hooks & Vars
  const theme = useTheme();
  const { skin, direction, navCollapsed, verticalNavToggleType } = settings;

  const isRail = navCollapsed && !navHover;
  const isOpen = groupActive.includes(item.title);
  const isSelected = isOpen || currentActiveGroup.includes(item.title);

  const handleGroupClick = () => {
    setGroupActive(
      verticalNavToggleType === 'collapse'
        ? toggleGroup({ item, openGroups: groupActive })
        : toggleAccordionGroup({ item, parent, openGroups: groupActive, activeGroups: currentActiveGroup }),
    );
  };

  const groupIcon = parent && !item.icon ? themeConfig.navSubItemIcon : item.icon;

  const railTextStyles = { opacity: isRail ? 0 : 1 };

  return (
    <CanViewNavGroup navGroup={item}>
      <ListItem
        disablePadding
        className='nav-group'
        onClick={handleGroupClick}
        sx={{ mt: 1.5, px: '0 !important', flexDirection: 'column' }}
      >
        <ListItemButton
          className={clsx({ 'Mui-selected': isSelected })}
          sx={{
            py: 2.25,
            width: '100%',
            ...getGroupButtonColors(theme, skin),
            borderTopRightRadius: 100,
            borderBottomRightRadius: 100,
            transition: 'padding-left .25s ease-in-out',
            ...getNavRowPadding(isRail, collapsedNavWidth, navigationBorderWidth),
            '& .nav-text-inner': {
              display: 'inline-block',
              whiteSpace: 'nowrap',
              transform: 'translateX(0)',
              transition: 'transform 1.5s ease-in-out',
            },
            '&:hover .nav-text-inner': {
              transform: 'translateX(var(--nav-scroll-dist, 0px))',
            },
          }}
        >
          {isSubToSub ? null : <VerticalNavGroupIcon icon={groupIcon} isRail={isRail} hasParent={!!parent} />}
          <MenuItemTextWrapper
            sx={{
              ...railTextStyles,
              ...(isSubToSub ? { ml: 9 } : {}),
            }}
          >
            <NavMenuText text={item.title} collapsed={isRail} />
            <Box className='menu-item-meta' sx={{ ml: 0.8, display: 'flex', alignItems: 'center' }}>
              <NavItemBadge item={item} mr={0.8} />
              <VerticalNavGroupToggleIcon isOpen={isOpen} skin={skin} direction={direction} />
            </Box>
          </MenuItemTextWrapper>
        </ListItemButton>
        <Collapse
          component='ul'
          onClick={(e) => e.stopPropagation()}
          in={isOpen}
          sx={{
            pl: 0,
            width: '100%',
            ...railTextStyles,
            transition: 'all .25s ease-in-out',
          }}
        >
          <VerticalNavItems
            {...props}
            parent={item}
            navVisible={navVisible}
            verticalNavItems={item.children}
            isSubToSub={parent && item.children ? item : undefined}
          />
        </Collapse>
      </ListItem>
    </CanViewNavGroup>
  );
};

export default VerticalNavGroup;
