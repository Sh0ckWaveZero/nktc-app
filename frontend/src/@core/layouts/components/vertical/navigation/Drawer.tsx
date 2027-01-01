'use client';

// ** React Imports
import React from 'react';

// ** MUI Imports
import { useTheme } from '@mui/material/styles';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';

// ** Type Import
import { Settings } from '@/@core/context/settingsContext';
import { MOTION_TRANSITION } from '@/@core/theme/tokens';

interface Props {
  hidden: boolean;
  navWidth: number;
  navHover: boolean;
  settings: Settings;
  navVisible: boolean;
  children: React.ReactNode;
  collapsedNavWidth: number;
  navigationBorderWidth: number;
  setNavHover: (values: boolean) => void;
  setNavVisible: (value: boolean) => void;
}

const Drawer = (props: Props) => {
  // ** Props
  const { hidden, children, navWidth, settings, navVisible, setNavVisible, collapsedNavWidth } = props;

  // ** Hook
  const theme = useTheme();

  // ** Vars
  const { navCollapsed } = settings;

  // Drawer Props for Mobile & Tablet screens
  const MobileDrawerProps = {
    open: navVisible,
    onOpen: () => setNavVisible(true),
    onClose: () => setNavVisible(false),
    ModalProps: {
      keepMounted: true, // Better open performance on mobile.
    },
  };

  // The desktop rail stays at its collapsed width. Item labels and groups
  // provide their own tooltips and flyouts instead of expanding this drawer.
  const DesktopDrawerProps = {
    open: true,
    onOpen: () => null,
    onClose: () => null,
    onMouseEnter: () => undefined,
    onMouseLeave: () => undefined,
  };

  return (
    <SwipeableDrawer
      className='layout-vertical-nav'
      variant={hidden ? 'temporary' : 'permanent'}
      {...(hidden ? { ...MobileDrawerProps } : { ...DesktopDrawerProps })}
      sx={{
        overflowX: 'hidden',
        transition: `width ${MOTION_TRANSITION.surface}`,
        width: !hidden && navCollapsed ? collapsedNavWidth : navWidth,
        flexShrink: 0,
        '& ul': {
          listStyle: 'none',
        },
        '& .MuiListItem-gutters': {
          paddingLeft: theme.spacing(1),
          paddingRight: theme.spacing(1),
        },
        '& .MuiDrawer-paper': {
          left: 'unset',
          right: 'unset',
          overflowX: 'hidden',
          transition: `width ${MOTION_TRANSITION.surface}, box-shadow ${MOTION_TRANSITION.surface}`,
          width: !hidden && navCollapsed ? collapsedNavWidth : navWidth,
          '& .MuiListItemIcon-root': {
            fontSize: '1.3rem',
          },
          backgroundColor: theme.palette.customColors.frameBg,
          display: 'flex',
          flexDirection: 'column',
          top: 0,
          bottom: 0,
          height: '100%',
          borderRadius: 0,
          ...(!hidden && navCollapsed ? { boxShadow: 1 } : {}),
          border: 0,
          borderRight: 0,
        },
      }}
    >
      {children}
    </SwipeableDrawer>
  );
};

export default Drawer;
