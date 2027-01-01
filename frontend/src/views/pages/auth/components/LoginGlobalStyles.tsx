import GlobalStyles from '@mui/material/GlobalStyles';

const LoginGlobalStyles = () => (
  <GlobalStyles
    styles={(theme) => ({
      '.layout-wrapper': {
        height: '100dvh',
        overflowY: 'auto',
      },
      '.layout-wrapper .content-center': {
        padding: 'calc(64px + env(safe-area-inset-top, 0px)) 0 max(24px, env(safe-area-inset-bottom, 0px)) !important',
        margin: '0 !important',
        width: '100%',
        height: '100dvh',
        minHeight: '100dvh',
        [theme.breakpoints.up('sm')]: {
          padding: `${theme.spacing(2)} !important`,
          height: 'auto',
          minHeight: 'auto',
        },
        [theme.breakpoints.up('md')]: {
          padding: `${theme.spacing(3)} !important`,
        },
        [theme.breakpoints.up('lg')]: {
          padding: `${theme.spacing(4)} !important`,
        },
        [theme.breakpoints.up('xl')]: {
          padding: `${theme.spacing(5)} !important`,
        },
      },
    })}
  />
);

export default LoginGlobalStyles;
