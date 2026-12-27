import GlobalStyles from '@mui/material/GlobalStyles';

const LoginGlobalStyles = () => (
  <GlobalStyles
    styles={(theme) => ({
      '.layout-wrapper': {
        height: '100dvh',
        overflow: 'hidden',
      },
      '.layout-wrapper .content-center': {
        padding: '0 !important',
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
