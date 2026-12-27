'use client';

// ** MUI Imports
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import { useTheme } from '@mui/material/styles';

// ** Components
import AppBarBrandLink from '../shared-components/AppBarBrandLink';

const BlankLayoutAppBar = () => {
  // ** Hooks
  const theme = useTheme();

  return (
    <AppBar elevation={3} color='default' position='sticky'>
      <Toolbar
        sx={{
          justifyContent: 'space-between',
          p: (theme) => `${theme.spacing(0, 6)} !important`,
          minHeight: `${theme.mixins.toolbar.minHeight}px !important`,
        }}
      >
        <AppBarBrandLink />
      </Toolbar>
    </AppBar>
  );
};

export default BlankLayoutAppBar;
