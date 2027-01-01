// ** React Import
import { ReactNode } from 'react';
import Link from 'next/link';
import IconButton from '@mui/material/IconButton';
import Box, { BoxProps } from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';
import { Settings } from '@/@core/context/settingsContext';
import themeConfig from '@/configs/themeConfig';
import { useSystemSettings } from '@/hooks/queries';
import CollegeLogo from '@/@core/components/college-logo';
import { Close } from '@/@core/components/icon/lucide';

interface Props {
  hidden: boolean;
  navHover: boolean;
  settings: Settings;
  collapsedNavWidth: number;
  menuLockedIcon?: ReactNode;
  menuUnlockedIcon?: ReactNode;
  navigationBorderWidth: number;
  toggleNavVisibility: () => void;
  verticalNavMenuBranding?: (props?: any) => ReactNode;
}

// ** Styled Components
const MenuHeaderWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingRight: theme.spacing(4.5),
  transition: 'padding .25s ease-in-out',
  minHeight: theme.mixins.toolbar.minHeight,
}));

const HeaderTitle = styled(Typography)<TypographyProps>(({ theme }) => ({
  fontWeight: 600,
  lineHeight: 'normal',
  color: theme.palette.text.primary,
  transition: 'opacity .25s ease-in-out, margin .25s ease-in-out',
}));

const StyledLink = styled('div')({
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
  textDecoration: 'none',
});

const LinkStyled = styled(Link)(({ theme }) => ({
  textDecoration: 'none',
  color: theme.palette.primary.main,
}));

const VerticalNavHeader = (props: Props) => {
  // ** Props
  const {
    hidden,
    navHover,
    settings,
    collapsedNavWidth,
    toggleNavVisibility,
    navigationBorderWidth,
    verticalNavMenuBranding: userVerticalNavMenuBranding,
  } = props;

  // ** Hooks & Vars
  const { settings: systemSettings } = useSystemSettings();
  const { navCollapsed } = settings;

  const menuCollapsedStyles = navCollapsed && !navHover ? { opacity: 0 } : { opacity: 1 };

  const menuHeaderPaddingLeft = () => {
    if (navCollapsed && !navHover) {
      if (userVerticalNavMenuBranding) {
        return 0;
      } else {
        return (collapsedNavWidth - navigationBorderWidth - 30) / 8;
      }
    } else {
      return 6;
    }
  };

  return (
    <MenuHeaderWrapper className='nav-header' sx={{ pl: menuHeaderPaddingLeft() }}>
      {userVerticalNavMenuBranding ? (
        userVerticalNavMenuBranding(props)
      ) : (
        <LinkStyled href='/' passHref>
          <StyledLink>
            <CollegeLogo />
            <Box sx={{ minWidth: 0, ...menuCollapsedStyles, ...(navCollapsed && !navHover ? {} : { ml: 2 }) }}>
              <HeaderTitle variant='subtitle2' noWrap>
                {systemSettings?.collegeAcronym || 'NKTC'}
              </HeaderTitle>
              <Typography variant='caption' color='text.secondary' noWrap sx={{ display: 'block', maxWidth: 164 }}>
                {systemSettings?.collegeName || themeConfig.templateName}
              </Typography>
            </Box>
          </StyledLink>
        </LinkStyled>
      )}

      {hidden ? (
        <IconButton
          disableRipple
          aria-label='ปิดเมนูนำทาง'
          onClick={toggleNavVisibility}
          sx={{ p: 0, backgroundColor: 'transparent !important' }}
        >
          <Close fontSize='small' />
        </IconButton>
      ) : null}
    </MenuHeaderWrapper>
  );
};

export default VerticalNavHeader;
