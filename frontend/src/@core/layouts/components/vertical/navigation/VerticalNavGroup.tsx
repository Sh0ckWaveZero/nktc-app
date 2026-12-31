'use client';

// ** MUI Imports
import Collapse from '@mui/material/Collapse';
import ListItem from '@mui/material/ListItem';
import Box, { BoxProps } from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import { styled, useTheme } from '@mui/material/styles';
import ListItemButton, { ListItemButtonProps } from '@mui/material/ListItemButton';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Typography from '@mui/material/Typography';
import { usePathname } from 'next/navigation';
import { ReactNode, Ref, useEffect, useRef, useState } from 'react';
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
import { MOTION_TRANSITION } from '@/@core/theme/tokens';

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
  transition: `opacity ${MOTION_TRANSITION.surface}`,
  ...(themeConfig.menuTextTruncate && { overflow: 'hidden' }),
}));

const MenuGroupToggleRightIcon = styled(ChevronRight)(({ theme }) => ({
  color: theme.palette.text.primary,
  transition: `transform ${MOTION_TRANSITION.surface}`,
}));

const MenuGroupToggleLeftIcon = styled(ChevronLeft)(({ theme }) => ({
  color: theme.palette.text.primary,
  transition: `transform ${MOTION_TRANSITION.surface}`,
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
      transition: `margin ${MOTION_TRANSITION.surface}`,
      minWidth: 0,
      justifyContent: 'center',
      ...(isRail ? { mr: 0 } : { mr: 2.5 }),
      ...(hasParent ? { ml: 1.25, mr: 3.75 } : {}), // This line should be after the isRail condition for proper styling
      '& svg': { fontSize: hasParent ? '1rem' : '1.125rem' },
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
        fontSize: '1rem',
        ...(isOpen ? { transform: isLtr ? 'rotate(90deg)' : 'rotate(-90deg)' } : {}),
      }}
    />
  );
};

interface VerticalNavGroupContentProps {
  item: NavGroup;
  isOpen: boolean;
  isRail: boolean;
  hasParent: boolean;
  isSubToSub: boolean;
  settings: Settings;
}

const VerticalNavGroupContent = ({
  item,
  isOpen,
  isRail,
  hasParent,
  isSubToSub,
  settings,
}: VerticalNavGroupContentProps) => (
  <>
    {!isSubToSub && (
      <VerticalNavGroupIcon
        icon={hasParent && !item.icon ? themeConfig.navSubItemIcon : item.icon}
        isRail={isRail}
        hasParent={hasParent}
      />
    )}
    {!isRail && (
      <MenuItemTextWrapper sx={isSubToSub ? { ml: 9 } : undefined}>
        <NavMenuText text={item.title} collapsed={false} />
        <Box className='menu-item-meta' sx={{ ml: 0.8, display: 'flex', alignItems: 'center' }}>
          <NavItemBadge item={item} mr={0.8} />
          <VerticalNavGroupToggleIcon isOpen={isOpen} skin={settings.skin} direction={settings.direction} />
        </Box>
      </MenuItemTextWrapper>
    )}
  </>
);

/** Opens the children of a group beside the collapsed (rail) navigation. */
const useRailFlyout = (pathname: string | null) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setAnchor(null);
  }
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flyoutRef = useRef<HTMLDivElement | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const open = (target: HTMLElement, focusFirstItem = false) => {
    cancelClose();
    setAnchor(target);
    if (focusFirstItem) {
      window.requestAnimationFrame(() => {
        flyoutRef.current?.querySelector<HTMLElement>('a[href], button')?.focus();
      });
    }
  };
  const close = () => {
    cancelClose();
    setAnchor(null);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setAnchor(null), 180);
  };

  useEffect(() => cancelClose, []);

  const triggerProps: ListItemButtonProps = {
    'aria-haspopup': 'menu',
    'aria-expanded': Boolean(anchor),
    onMouseEnter: (event) => open(event.currentTarget),
    onMouseLeave: scheduleClose,
    onFocus: (event) => open(event.currentTarget),
    onKeyDown: (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
        event.preventDefault();
        open(event.currentTarget, true);
      }
      if (event.key === 'Escape') close();
    },
    onClick: (event) => {
      event.stopPropagation();
      if (anchor) close();
      else open(event.currentTarget);
    },
  };

  const popperProps = { anchor, panelRef: flyoutRef, onClose: close, onEnter: cancelClose, onLeave: scheduleClose };

  return { triggerProps, popperProps };
};

interface RailFlyoutProps {
  title: string;
  anchor: HTMLElement | null;
  panelRef: Ref<HTMLDivElement>;
  onClose: () => void;
  onEnter: () => void;
  onLeave: () => void;
  children: ReactNode;
}

const RailFlyout = ({ title, anchor, panelRef, onClose, onEnter, onLeave, children }: RailFlyoutProps) => (
  <Popper
    open={Boolean(anchor)}
    anchorEl={anchor}
    placement='right-start'
    modifiers={[{ name: 'offset', options: { offset: [0, 24] } }]}
    sx={{ zIndex: (currentTheme) => currentTheme.zIndex.modal + 1 }}
  >
    <ClickAwayListener onClickAway={onClose}>
      <Paper
        ref={panelRef}
        role='menu'
        elevation={8}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onClose();
            anchor?.focus();
          }
        }}
        sx={{
          width: 288,
          maxHeight: 'min(70vh, 560px)',
          overflowY: 'auto',
          p: 1.25,
          borderRadius: 'var(--shape-surface, 8px)',
        }}
      >
        <Typography variant='subtitle2' sx={{ px: 1.5, py: 1, color: 'text.secondary' }}>
          {title}
        </Typography>
        {children}
      </Paper>
    </ClickAwayListener>
  </Popper>
);

const RAIL_BUTTON_SX = {
  p: 0,
  width: 40,
  minWidth: 40,
  height: 40,
  minHeight: 40,
  mx: 'auto',
  justifyContent: 'center',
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
  const { skin, navCollapsed, verticalNavToggleType } = settings;
  const { triggerProps: railTriggerProps, popperProps } = useRailFlyout(usePathname());

  const isRail = navCollapsed && !navVisible;
  const isOpen = groupActive.includes(item.title);
  // กลุ่มที่กางอยู่ไม่ต้องระบายพื้น เพราะรายการข้างในแสดงหน้าปัจจุบันอยู่แล้ว
  const isSelected = currentActiveGroup.includes(item.title) && (isRail || !isOpen);

  const handleGroupClick = () => {
    setGroupActive(
      verticalNavToggleType === 'collapse'
        ? toggleGroup({ item, openGroups: groupActive })
        : toggleAccordionGroup({ item, parent, openGroups: groupActive, activeGroups: currentActiveGroup }),
    );
  };

  const triggerProps = isRail ? railTriggerProps : { 'aria-expanded': isOpen, onClick: handleGroupClick };
  const childProps = {
    ...props,
    parent: item,
    verticalNavItems: item.children,
    isSubToSub: parent && item.children ? item : undefined,
  };

  return (
    <CanViewNavGroup navGroup={item}>
      <ListItem disablePadding className='nav-group' sx={{ mt: 0.5, px: '1 !important', flexDirection: 'column' }}>
        <ListItemButton
          aria-label={item.title}
          {...triggerProps}
          className={clsx({ 'Mui-selected': isSelected })}
          sx={{
            ...(isRail ? RAIL_BUTTON_SX : { py: 1, minHeight: 36, width: '100%' }),
            ...getGroupButtonColors(theme, skin),
            borderRadius: 'var(--shape-control, 6px)',
            ...getNavRowPadding(isRail, collapsedNavWidth, navigationBorderWidth),
          }}
        >
          <VerticalNavGroupContent
            item={item}
            isOpen={isOpen}
            isRail={isRail}
            hasParent={!!parent}
            isSubToSub={!!isSubToSub}
            settings={settings}
          />
        </ListItemButton>
        {isRail ? (
          <RailFlyout title={item.title} {...popperProps}>
            <VerticalNavItems {...childProps} settings={{ ...settings, navCollapsed: false }} navHover />
          </RailFlyout>
        ) : (
          <Collapse
            component='ul'
            onClick={(event) => event.stopPropagation()}
            in={isOpen}
            sx={{ pl: 0, width: '100%' }}
          >
            <VerticalNavItems {...childProps} />
          </Collapse>
        )}
      </ListItem>
    </CanViewNavGroup>
  );
};

export default VerticalNavGroup;
