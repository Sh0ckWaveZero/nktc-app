'use client';

// ** React Import
import { ComponentProps, ReactNode, useRef } from 'react';

// ** Next Import
import { usePathname } from 'next/navigation';

// ** MUI Import
import List from '@mui/material/List';
import Box, { BoxProps } from '@mui/material/Box';
import { styled, useTheme } from '@mui/material/styles';

// ** Type Import
import { Settings } from '@/@core/context/settingsContext';
import { VerticalNavItemsType } from '@/@core/layouts/types';

import themeConfig from '@/configs/themeConfig';

// ** Component Imports
import Drawer from './Drawer';
import NavScrollArea from './NavScrollArea';
import VerticalNavItems from './VerticalNavItems';
import VerticalNavHeader from './VerticalNavHeader';

// ** Hook & Style Imports
import { useNavGroups } from './useNavGroups';
import { getScrollShadowStyles } from './nav-styles';

interface Props {
  hidden: boolean;
  navWidth: number;
  navHover: boolean;
  settings: Settings;
  children: ReactNode;
  navVisible: boolean;
  collapsedNavWidth: number;
  navigationBorderWidth: number;
  toggleNavVisibility: () => void;
  setNavHover: (values: boolean) => void;
  setNavVisible: (value: boolean) => void;
  verticalNavItems?: VerticalNavItemsType;
  saveSettings: (values: Settings) => void;
  verticalNavMenuContent?: (props?: any) => ReactNode;
  afterVerticalNavMenuContent?: (props?: any) => ReactNode;
  beforeVerticalNavMenuContent?: (props?: any) => ReactNode;
}

const NO_ITEMS: VerticalNavItemsType = [];

const StyledBoxForShadow = styled(Box)<BoxProps>(({ theme }) => ({
  top: 60,
  left: -8,
  zIndex: 2,
  display: 'none',
  position: 'absolute',
  pointerEvents: 'none',
  width: 'calc(100% + 15px)',
  height: theme.mixins.toolbar.minHeight,
  '&.d-block': {
    display: 'block',
  },
}));

const isPinned = (item: VerticalNavItemsType[number]) => 'pinnedToBottom' in item && Boolean(item.pinnedToBottom);

const getListSx = (navCollapsed: boolean) => ({ transition: 'padding .25s ease', pr: navCollapsed ? 1.25 : 4.5 });

/** รายการที่อยู่กับที่ท้ายเมนู ไม่เลื่อนไปกับรายการอื่น */
const PinnedNavItems = (props: ComponentProps<typeof VerticalNavItems>) => {
  const pinnedItems = props.verticalNavItems?.filter(isPinned) ?? NO_ITEMS;
  if (pinnedItems.length === 0) return null;

  return (
    <List className='nav-items-pinned' sx={{ ...getListSx(props.settings.navCollapsed), flexShrink: 0, pt: 1, pb: 2 }}>
      <VerticalNavItems {...props} verticalNavItems={pinnedItems} />
    </List>
  );
};

const Navigation = (props: Props) => {
  // ** Props
  const {
    navHover,
    settings,
    verticalNavItems,
    afterVerticalNavMenuContent,
    beforeVerticalNavMenuContent,
    verticalNavMenuContent: userVerticalNavMenuContent,
  } = props;

  // ** Ref
  const shadowRef: any = useRef(null);

  // ** Hooks
  const theme = useTheme();
  const pathname = usePathname();

  // ** Var
  const { skin, navCollapsed } = settings;
  const { activeGroups, openGroups, setOpenGroups } = useNavGroups({
    items: verticalNavItems ?? NO_ITEMS,
    pathname,
    navCollapsed,
    navHover,
  });
  const { afterVerticalNavMenuContentPosition, beforeVerticalNavMenuContentPosition } = themeConfig;

  const items = verticalNavItems ?? NO_ITEMS;
  const navItemProps = {
    ...props,
    groupActive: openGroups,
    setGroupActive: setOpenGroups,
    currentActiveGroup: activeGroups,
  };

  // ** Scroll Menu
  const scrollMenu = (container: HTMLElement) => {
    if (beforeVerticalNavMenuContentPosition === 'static' || !beforeVerticalNavMenuContent) {
      if (shadowRef && container.scrollTop > 0) {
        if (!shadowRef.current.classList.contains('d-block')) {
          shadowRef.current.classList.add('d-block');
        }
      } else {
        shadowRef.current.classList.remove('d-block');
      }
    }
  };

  return (
    <Drawer {...props}>
      <VerticalNavHeader {...props} />
      {beforeVerticalNavMenuContent && beforeVerticalNavMenuContentPosition === 'fixed'
        ? beforeVerticalNavMenuContent(props)
        : null}
      {(beforeVerticalNavMenuContentPosition === 'static' || !beforeVerticalNavMenuContent) && (
        <StyledBoxForShadow ref={shadowRef} sx={getScrollShadowStyles(theme, skin)} />
      )}
      <Box sx={{ position: 'relative', overflow: 'hidden', flex: 1, minHeight: 0, '& > .ps': { height: '100%' } }}>
        <NavScrollArea onScroll={scrollMenu}>
          {beforeVerticalNavMenuContent && beforeVerticalNavMenuContentPosition === 'static'
            ? beforeVerticalNavMenuContent(props)
            : null}
          {userVerticalNavMenuContent ? (
            userVerticalNavMenuContent(props)
          ) : (
            <List
              className='nav-items'
              sx={{ ...getListSx(navCollapsed), pt: 2, pb: 7, '& > :first-of-type': { mt: '0' } }}
            >
              <VerticalNavItems {...navItemProps} verticalNavItems={items.filter((item) => !isPinned(item))} />
            </List>
          )}
          {afterVerticalNavMenuContent && afterVerticalNavMenuContentPosition === 'static'
            ? afterVerticalNavMenuContent(props)
            : null}
        </NavScrollArea>
      </Box>
      <PinnedNavItems {...navItemProps} verticalNavItems={items} />
      {afterVerticalNavMenuContent && afterVerticalNavMenuContentPosition === 'fixed'
        ? afterVerticalNavMenuContent(props)
        : null}
    </Drawer>
  );
};

export default Navigation;
