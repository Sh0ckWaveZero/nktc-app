'use client';

// ** MUI Imports
import Collapse from '@mui/material/Collapse';
import ListItem from '@mui/material/ListItem';
import Box, { BoxProps } from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import { styled, useTheme } from '@mui/material/styles';
import ListItemButton from '@mui/material/ListItemButton';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Typography from '@mui/material/Typography';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import themeConfig from '@/configs/themeConfig';
import { toggleAccordionGroup, toggleGroup } from './nav-groups.utils';
import { getGroupButtonColors, getGroupToggleColor, getNavRowPadding } from './nav-styles';
import { NavGroup } from '@/@core/layouts/types';
import { Settings } from '@/@core/context/settingsContext';
import VerticalNavItems from './VerticalNavItems';
import UserIcon from '@/layouts/components/UserIcon';
import NavMenuText from './NavMenuText';
import CanViewNavGroup from '@/layouts/components/acl/CanViewNavGroup';
import NavItemBadge from '@/@core/layouts/components/shared-components/NavItemBadge';
import { ChevronLeft, ChevronRight } from '@/@core/components/icon/lucide';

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
      minWidth: 0,
      justifyContent: 'center',
      ...(isRail ? { mr: 0 } : { mr: 2.5 }),
      ...(hasParent ? { ml: 1.25, mr: 3.75 } : {}), // This line should be after the isRail condition for proper styling
      '& svg': { fontSize: hasParent ? '1rem' : '1.25rem' },
    }}
  >
    <UserIcon
      icon={icon}
      componentType='vertical-menu'
      iconProps={{
        sx: { ...(hasParent ? { fontSize: '1.125rem' } : {}) },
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
        fontSize: '1.25rem',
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
  const pathname = usePathname();
  const [flyoutAnchor, setFlyoutAnchor] = useState<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flyoutRef = useRef<HTMLDivElement | null>(null);

  const isRail = navCollapsed && !navVisible;
  const isOpen = groupActive.includes(item.title);
  const isSelected = isOpen || currentActiveGroup.includes(item.title);

  const handleGroupClick = () => {
    setGroupActive(
      verticalNavToggleType === 'collapse'
        ? toggleGroup({ item, openGroups: groupActive })
        : toggleAccordionGroup({ item, parent, openGroups: groupActive, activeGroups: currentActiveGroup }),
    );
  };

  const openFlyout = (anchor: HTMLElement, focusFirstItem = false) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setFlyoutAnchor(anchor);
    if (focusFirstItem) {
      window.requestAnimationFrame(() => {
        flyoutRef.current?.querySelector<HTMLElement>('a[href], button')?.focus();
      });
    }
  };
  const closeFlyout = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setFlyoutAnchor(null);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setFlyoutAnchor(null), 180);
  };

  useEffect(() => {
    closeFlyout();
  }, [pathname]);
  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const groupIcon = parent && !item.icon ? themeConfig.navSubItemIcon : item.icon;

  return (
    <CanViewNavGroup navGroup={item}>
      <ListItem disablePadding className='nav-group' sx={{ mt: 0.5, px: '1 !important', flexDirection: 'column' }}>
        <ListItemButton
          aria-label={item.title}
          aria-haspopup={isRail ? 'menu' : undefined}
          aria-expanded={isRail ? Boolean(flyoutAnchor) : isOpen}
          onMouseEnter={(event) => isRail && openFlyout(event.currentTarget)}
          onMouseLeave={() => isRail && scheduleClose()}
          onFocus={(event) => isRail && openFlyout(event.currentTarget)}
          onKeyDown={(event) => {
            if (!isRail) return;
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
              event.preventDefault();
              openFlyout(event.currentTarget, true);
            }
            if (event.key === 'Escape') closeFlyout();
          }}
          onClick={(event) => {
            if (isRail) {
              event.stopPropagation();
              if (flyoutAnchor) closeFlyout();
              else openFlyout(event.currentTarget);
              return;
            }
            handleGroupClick();
          }}
          className={clsx({ 'Mui-selected': isSelected })}
          sx={{
            ...(isRail
              ? { p: 0, width: 40, minWidth: 40, height: 40, minHeight: 40, mx: 'auto', justifyContent: 'center' }
              : { py: 1.25, minHeight: 38 }),
            ...(!isRail ? { width: '100%' } : {}),
            ...getGroupButtonColors(theme, skin),
            borderRadius: 'var(--shape-control, 6px)',
            ...getNavRowPadding(isRail, collapsedNavWidth, navigationBorderWidth),
          }}
        >
          {isSubToSub ? null : <VerticalNavGroupIcon icon={groupIcon} isRail={isRail} hasParent={!!parent} />}
          {!isRail && (
            <MenuItemTextWrapper sx={{ ...(isSubToSub ? { ml: 9 } : {}) }}>
              <NavMenuText text={item.title} collapsed={false} />
              <Box className='menu-item-meta' sx={{ ml: 0.8, display: 'flex', alignItems: 'center' }}>
                <NavItemBadge item={item} mr={0.8} />
                <VerticalNavGroupToggleIcon isOpen={isOpen} skin={skin} direction={direction} />
              </Box>
            </MenuItemTextWrapper>
          )}
        </ListItemButton>
        {!isRail && (
          <Collapse component='ul' onClick={(event) => event.stopPropagation()} in={isOpen} sx={{ pl: 0, width: '100%' }}>
            <VerticalNavItems
              {...props}
              parent={item}
              navVisible={navVisible}
              verticalNavItems={item.children}
              isSubToSub={parent && item.children ? item : undefined}
            />
          </Collapse>
        )}
        {isRail && (
          <Popper
            open={Boolean(flyoutAnchor)}
            anchorEl={flyoutAnchor}
            placement='right-start'
            modifiers={[{ name: 'offset', options: { offset: [0, 24] } }]}
            sx={{ zIndex: (currentTheme) => currentTheme.zIndex.modal + 1 }}
          >
            <ClickAwayListener onClickAway={closeFlyout}>
              <Paper
                ref={flyoutRef}
                role='menu'
                elevation={8}
                onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
                onMouseLeave={scheduleClose}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    closeFlyout();
                    flyoutAnchor?.focus();
                  }
                }}
                sx={{ width: 288, maxHeight: 'min(70vh, 560px)', overflowY: 'auto', p: 1.25, borderRadius: 'var(--shape-surface, 8px)' }}
              >
                <Typography variant='subtitle2' sx={{ px: 1.5, py: 1, color: 'text.secondary' }}>
                  {item.title}
                </Typography>
                <VerticalNavItems
                  {...props}
                  settings={{ ...settings, navCollapsed: false }}
                  navHover
                  parent={item}
                  navVisible={navVisible}
                  verticalNavItems={item.children}
                  isSubToSub={parent && item.children ? item : undefined}
                />
              </Paper>
            </ClickAwayListener>
          </Popper>
        )}
      </ListItem>
    </CanViewNavGroup>
  );
};

export default VerticalNavGroup;
