'use client';

// ** React Imports
import { ReactNode } from 'react';

// ** MUI Imports
import { styled, useTheme } from '@mui/material/styles';
import useScrollTrigger from '@mui/material/useScrollTrigger';
import MuiAppBar, { AppBarProps } from '@mui/material/AppBar';
import MuiToolbar, { ToolbarProps } from '@mui/material/Toolbar';

// ** Type Import
import { Settings } from '@/@core/context/settingsContext';

// ** Util Import
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';
import { APP_BAR_HEIGHT, CONTENT_GUTTER, CONTENT_MAX_WIDTH } from '@/@core/theme/tokens';

interface Props {
  hidden: boolean;
  settings: Settings;
  toggleNavVisibility: () => void;
  saveSettings: (values: Settings) => void;
  verticalAppBarContent?: (props?: any) => ReactNode;
}

// ช่องว่างข้างเมนูของ VerticalLayoutWrapper (หน่วย spacing) ที่แถบด้านบนยื่นออกไปทับ
const LAYOUT_GAP = 2;

const AppBar = styled(MuiAppBar)<AppBarProps>(({ theme }) => ({
  transition: 'none',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  backgroundColor: 'transparent',
  borderBottom: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.primary,
  minHeight: APP_BAR_HEIGHT.desktop,
  // กินช่องว่างรอบเนื้อหาของ VerticalLayoutWrapper เส้นขอบล่างจึงลากจากเมนูถึงขอบจอ
  [theme.breakpoints.up('sm')]: { paddingInline: theme.spacing(CONTENT_GUTTER.desktop) },
  [theme.breakpoints.up('md')]: {
    width: 'auto',
    marginInline: theme.spacing(-LAYOUT_GAP),
    paddingInline: theme.spacing(CONTENT_GUTTER.desktop + LAYOUT_GAP),
  },
  [theme.breakpoints.down('sm')]: {
    paddingInline: theme.spacing(CONTENT_GUTTER.mobile),
    minHeight: APP_BAR_HEIGHT.mobile,
  },
}));

const Toolbar = styled(MuiToolbar)<ToolbarProps>(({ theme }) => ({
  width: '100%',
  padding: `${theme.spacing(0)} !important`,
  // หัก 1px ของเส้นขอบล่าง ความสูงรวมจึงเท่า APP_BAR_HEIGHT
  minHeight: `${APP_BAR_HEIGHT.desktop - 1}px !important`,
  [theme.breakpoints.down('sm')]: { minHeight: `${APP_BAR_HEIGHT.mobile - 1}px !important` },
}));

const LayoutAppBar = (props: Props) => {
  // ** Props
  const { settings, verticalAppBarContent: userVerticalAppBarContent } = props;

  // ** Hooks
  const theme = useTheme();
  const scrollTrigger = useScrollTrigger({
    threshold: 0,
    disableHysteresis: true,
  });

  // ** Vars
  const { appBar, appBarBlur, contentWidth } = settings;

  if (appBar === 'hidden') {
    return null;
  }

  return (
    <AppBar
      elevation={0}
      color='default'
      className='layout-navbar'
      position={appBar === 'fixed' ? 'sticky' : 'static'}
      sx={
        appBar === 'fixed' && scrollTrigger
          ? {
              ...(appBarBlur && { backdropFilter: 'blur(8px)' }),
              backgroundColor: hexToRGBA(theme.palette.background.default, appBarBlur ? 0.85 : 1),
            }
          : undefined
      }
    >
      <Toolbar
        className='navbar-content-container'
        sx={{
          ...(contentWidth === 'boxed' && {
            maxWidth: `calc(${CONTENT_MAX_WIDTH}px - ${theme.spacing(CONTENT_GUTTER.desktop)} * 2)`,
          }),
        }}
      >
        {(userVerticalAppBarContent && userVerticalAppBarContent(props)) || null}
      </Toolbar>
    </AppBar>
  );
};

export default LayoutAppBar;
