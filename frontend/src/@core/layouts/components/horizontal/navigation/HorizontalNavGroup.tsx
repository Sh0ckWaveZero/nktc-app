'use client';

// ** React Imports
import React, { type Ref } from 'react';

// ** Next Import
import { usePathname } from 'next/navigation';

// ** MUI Imports
import Box from '@mui/material/Box';
import Fade from '@mui/material/Fade';
import List from '@mui/material/List';
import Paper from '@mui/material/Paper';
import { styled, useTheme, type Theme } from '@mui/material/styles';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import MuiListItem, { ListItemProps } from '@mui/material/ListItem';

// ** Third Party Imports
import clsx from 'clsx';

// ** Icons Imports
import ChevronDown from 'mdi-material-ui/ChevronDown';
import ChevronLeft from 'mdi-material-ui/ChevronLeft';
import ChevronRight from 'mdi-material-ui/ChevronRight';

// ** Theme Config Import
import themeConfig from '@/configs/themeConfig';

// ** Types
import { NavGroup } from '@/@core/layouts/types';
import { Settings } from '@/@core/context/settingsContext';

// ** Custom Components Imports
import HorizontalNavItems from './HorizontalNavItems';
import { useNavGroupMenu } from './useNavGroupMenu';
import HorizontalNavItemLabel from './HorizontalNavItemLabel';
import NavItemBadge from '@/@core/layouts/components/shared-components/NavItemBadge';
import CanViewNavGroup from '@/layouts/components/acl/CanViewNavGroup';

// ** Utils
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';
import { hasActiveChild } from '@/@core/layouts/utils';

interface Props {
  item: NavGroup;
  settings: Settings;
  hasParent?: boolean;
}

// ** Styled Components
const ListItem = styled(MuiListItem, {
  shouldForwardProp: (prop) => prop !== 'ownerState',
})<ListItemProps>(({ theme }) => ({
  cursor: 'pointer',
  paddingTop: theme.spacing(2.25),
  paddingBottom: theme.spacing(2.25),
  '&:hover': {
    background: theme.palette.action.hover,
  },
}));

const NavigationMenu = styled(Paper)(({ theme }) => ({
  overflowY: 'auto',
  overflowX: 'hidden',
  padding: theme.spacing(2, 0),
  maxHeight: 'calc(100vh - 13rem)',
  backgroundColor: theme.palette.background.paper,
  ...(themeConfig.menuTextTruncate ? { width: 260 } : { minWidth: 260 }),

  '&::-webkit-scrollbar': {
    width: 6,
  },
  '&::-webkit-scrollbar-thumb': {
    borderRadius: 20,
    background: hexToRGBA('#B0ACB5', 0.6),
    ...theme.applyStyles('dark', {
      background: hexToRGBA('#575468', 0.6),
    }),
  },
  '&::-webkit-scrollbar-track': {
    borderRadius: 20,
    background: 'transparent',
  },
  '& .MuiList-root': {
    paddingTop: 0,
    paddingBottom: 0,
  },
  '& .menu-group.Mui-selected': {
    borderRadius: 0,
    backgroundColor: theme.palette.action.hover,
  },
}));

const getMenuPaperStyles = (theme: Theme, skin: Settings['skin'], hasParent?: boolean) => ({
  ...(hasParent
    ? {
        overflowY: 'auto',
        overflowX: 'visible',
        maxHeight: 'calc(100vh - 21rem)',
      }
    : {}),
  ...(skin === 'bordered'
    ? {
        boxShadow: theme.shadows[0],
        border: `1px solid ${theme.palette.divider}`,
      }
    : { boxShadow: theme.shadows[4] }),
});

const getGroupRowStyles = (theme: Theme, menuOpen: boolean, hasParent?: boolean) => ({
  ...(menuOpen ? { backgroundColor: theme.palette.action.hover } : {}),
  ...(!hasParent
    ? {
        px: 5.5,
        borderRadius: 3.5,
        '&.Mui-selected': {
          boxShadow: 3,
          backgroundImage: `linear-gradient(98deg, ${theme.palette.customColors.primaryGradient}, ${theme.palette.primary.main} 94%)`,
          '& .MuiTypography-root, & .MuiListItemIcon-root, & .MuiSvgIcon-root': {
            color: 'common.white',
          },
        },
      }
    : { px: 5 }),
});

const getParentGap = (skin: Settings['skin']) => (skin === 'bordered' ? 2.5 : 2.25);

interface GroupRowContentProps {
  ref: Ref<HTMLElement>;
  item: NavGroup;
  hasParent?: boolean;
  direction: Settings['direction'];
}

const GroupRowContent = ({ ref, item, hasParent, direction }: GroupRowContentProps) => {
  const SubGroupIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;
  const ToggleIcon = hasParent ? SubGroupIcon : ChevronDown;

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
      ref={ref}
    >
      <HorizontalNavItemLabel item={item} hasParent={hasParent} />
      <Box sx={{ ml: 1.6, display: 'flex', alignItems: 'center' }}>
        <NavItemBadge item={item} mr={1.6} />
        <ToggleIcon sx={{ fontSize: '1.375rem', color: 'text.primary' }} />
      </Box>
    </Box>
  );
};

const HorizontalNavGroup = (props: Props) => {
  // ** Props
  const { item, hasParent, settings } = props;

  // ** Hooks & Vars
  const theme = useTheme();
  const pathname = usePathname();
  const currentURL = pathname;
  const { skin, direction } = settings;
  const { horizontalMenuToggle, horizontalMenuAnimation } = themeConfig;

  const { menuOpen, openMenu, closeMenu, toggleMenu, setReferenceElement, setPopperElement, popper, parentSide } =
    useNavGroupMenu({ pathname, direction, hasParent });

  const WrapperCondition = horizontalMenuToggle === 'click';
  const MainWrapper: any = WrapperCondition ? ClickAwayListener : 'div';
  const ChildWrapper = WrapperCondition ? 'div' : React.Fragment;
  const AnimationWrapper = horizontalMenuAnimation ? Fade : React.Fragment;

  return (
    <CanViewNavGroup navGroup={item}>
      <MainWrapper {...(WrapperCondition ? { onClickAway: closeMenu } : { onMouseLeave: closeMenu })}>
        <ChildWrapper>
          <List component='div' sx={{ py: skin === 'bordered' ? 2.625 : 2.75 }}>
            <ListItem
              aria-haspopup='true'
              {...(WrapperCondition ? { onClick: toggleMenu } : { onMouseEnter: openMenu })}
              className={clsx('menu-group', {
                'Mui-selected': hasActiveChild(item, currentURL),
              })}
              sx={getGroupRowStyles(theme, menuOpen, hasParent)}
            >
              <GroupRowContent ref={setReferenceElement} item={item} hasParent={hasParent} direction={direction} />
            </ListItem>
            <AnimationWrapper
              {...(horizontalMenuAnimation && {
                in: menuOpen,
                timeout: { exit: 300, enter: 400 },
              })}
            >
              <Box
                style={popper.style}
                ref={setPopperElement}
                {...popper.attributes}
                sx={{
                  zIndex: theme.zIndex.appBar,
                  ...(!horizontalMenuAnimation && {
                    display: menuOpen ? 'block' : 'none',
                  }),
                  pl: parentSide === 'left' ? getParentGap(skin) : 0,
                  pr: parentSide === 'right' ? getParentGap(skin) : 0,
                  ...(hasParent ? { position: 'fixed !important' } : { pt: skin === 'bordered' ? 5.5 : 5.75 }),
                }}
              >
                <NavigationMenu sx={getMenuPaperStyles(theme, skin, hasParent)}>
                  <HorizontalNavItems {...props} hasParent horizontalNavItems={item.children} />
                </NavigationMenu>
              </Box>
            </AnimationWrapper>
          </List>
        </ChildWrapper>
      </MainWrapper>
    </CanViewNavGroup>
  );
};

export default HorizontalNavGroup;
