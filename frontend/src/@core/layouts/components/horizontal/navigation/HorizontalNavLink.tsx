// ** React Imports
import React, { ElementType } from 'react';

// ** Next Imports
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// ** MUI Imports
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import { styled } from '@mui/material/styles';
import MuiListItem, { ListItemProps } from '@mui/material/ListItem';

// ** Third Party Imports
import clsx from 'clsx';

// ** Types
import { NavLink } from '@/@core/layouts/types';
import { Settings } from '@/@core/context/settingsContext';

// ** Custom Components Imports
import HorizontalNavItemLabel from './HorizontalNavItemLabel';
import NavItemBadge from '@/@core/layouts/components/shared-components/NavItemBadge';
import CanViewNavLink from '@/layouts/components/acl/CanViewNavLink';

// ** Util Import
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';

interface Props {
  item: NavLink;
  settings: Settings;
  hasParent: boolean;
}

const ListItem = styled(MuiListItem, {
  shouldForwardProp: (prop) => prop !== 'component' && prop !== 'target' && prop !== 'ownerState',
})<ListItemProps & { component?: ElementType; target?: '_blank' | undefined }>(({ theme }) => ({
  width: 'auto',
  paddingTop: theme.spacing(2.25),
  color: theme.palette.text.primary,
  paddingBottom: theme.spacing(2.25),
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
  '&.active, &.active:hover': {
    backgroundColor: hexToRGBA(theme.palette.primary.main, 0.08),
  },
  '&.active .MuiTypography-root, &.active .MuiListItemIcon-root': {
    color: theme.palette.primary.main,
  },
}));

const HorizontalNavLink = (props: Props) => {
  // ** Props
  const { item, settings, hasParent } = props;

  // ** Hook & Vars
  const pathname = usePathname();
  const Wrapper = !hasParent ? List : React.Fragment;

  return (
    <CanViewNavLink navLink={item}>
      <Wrapper
        {...(!hasParent
          ? {
              component: 'div',
              sx: { py: settings.skin === 'bordered' ? 2.625 : 2.75 },
            }
          : {})}
      >
        <Link href={`${item.path}`} passHref>
          <ListItem
            component={'p'}
            className={clsx({ active: pathname === item.path })}
            target={item.openInNewTab ? '_blank' : undefined}
            onClick={(e) => {
              if (item.path === undefined) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            sx={{
              pointerEvents: item.disabled ? 'none' : 'auto',
              opacity: item.disabled ? 0.5 : 1,
              ...(item.disabled ? {} : { cursor: 'pointer' }),
              ...(!hasParent
                ? {
                    px: 5.5,
                    borderRadius: 'var(--shape-control, 6px)',
                    '&.active, &.active:hover': {
                      boxShadow: 3,
                      backgroundImage: (theme) =>
                        `linear-gradient(98deg, ${theme.palette.customColors.primaryGradient}, ${theme.palette.primary.main} 94%)`,
                      '& .MuiTypography-root, & .MuiListItemIcon-root': {
                        color: 'common.white',
                      },
                    },
                  }
                : { px: 5 }),
            }}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <HorizontalNavItemLabel item={item} hasParent={hasParent} />
              <NavItemBadge item={item} ml={1.6} />
            </Box>
          </ListItem>
        </Link>
      </Wrapper>
    </CanViewNavLink>
  );
};

export default HorizontalNavLink;
