// ** MUI Imports
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import { styled, type SxProps, type Theme } from '@mui/material/styles';
import MuiToolbar, { ToolbarProps } from '@mui/material/Toolbar';

// ** Type Import
import type { LayoutProps } from '@/@core/layouts/types';
import type { Settings } from '@/@core/context/settingsContext';

// ** Components
import Navigation from '../navigation';
import AppBarContent from '../app-bar-content';

// ** Util Import
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';

const Toolbar = styled(MuiToolbar)<ToolbarProps>(({ theme }) => ({
  width: '100%',
  padding: `${theme.spacing(0, 6)} !important`,
  [theme.breakpoints.down('sm')]: {
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(4),
  },
  [theme.breakpoints.down('xs')]: {
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(2),
  },
}));

const getAppBarStyles = ({ skin, appBar, appBarBlur }: Settings): SxProps<Theme> => ({
  alignItems: 'center',
  color: 'text.primary',
  justifyContent: 'center',
  ...(appBar === 'static' && { zIndex: 13 }),
  backgroundColor: (theme) => theme.palette.background.paper,
  ...(skin === 'bordered' && {
    borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
  }),
  transition: 'border-bottom 0.2s ease-in-out, backdrop-filter .25s ease-in-out, box-shadow .25s ease-in-out',
  ...(appBar === 'fixed' &&
    appBarBlur && {
      backdropFilter: 'blur(8px)',
      backgroundColor: (theme) => hexToRGBA(theme.palette.background.paper, 0.85),
    }),
});

/** App bar of the horizontal layout, with the navigation menu under it. */
const HorizontalAppBar = (props: LayoutProps) => {
  const { settings, horizontalNavMenuContent } = props;
  const { skin, appBar, navHidden, contentWidth } = settings;
  const boxedStyles = contentWidth === 'boxed' ? { '@media (min-width:1440px)': { maxWidth: 1440 } } : {};

  return (
    <AppBar
      color='default'
      elevation={skin === 'bordered' ? 0 : 3}
      className='layout-navbar-and-nav-container'
      position={appBar === 'fixed' ? 'sticky' : 'static'}
      sx={getAppBarStyles(settings)}
    >
      {/* Navbar / AppBar */}
      <Box
        className='layout-navbar'
        sx={{
          width: '100%',
          ...(navHidden
            ? {}
            : {
                borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
              }),
        }}
      >
        <Toolbar
          className='navbar-content-container'
          sx={{
            mx: 'auto',
            ...boxedStyles,
            minHeight: (theme) => `${(theme.mixins.toolbar.minHeight as number) - 1}px !important`,
          }}
        >
          <AppBarContent {...props} />
        </Toolbar>
      </Box>

      {/* Navigation Menu */}
      {navHidden ? null : (
        <Box className='layout-horizontal-nav' sx={{ width: '100%' }}>
          <Toolbar
            className='horizontal-nav-content-container'
            sx={{
              mx: 'auto',
              ...boxedStyles,
              minHeight: (theme) =>
                `${(theme.mixins.toolbar.minHeight as number) - (skin === 'bordered' ? 1 : 0)}px !important`,
            }}
          >
            {horizontalNavMenuContent?.(props) || <Navigation {...props} />}
          </Toolbar>
        </Box>
      )}
    </AppBar>
  );
};

export default HorizontalAppBar;
