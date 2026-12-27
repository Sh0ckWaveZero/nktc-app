// ** React Imports
import { useState } from 'react';

// ** Third Party Components
import PerfectScrollbar from 'react-perfect-scrollbar';

// ** MUI Imports
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box, { BoxProps } from '@mui/material/Box';
import MuiDrawer, { DrawerProps } from '@mui/material/Drawer';

// ** Icons Imports
import Close from 'mdi-material-ui/Close';
import CogOutline from 'mdi-material-ui/CogOutline';

// ** Type Import
import type { Settings } from '@/@core/context/settingsContext';

// ** Hook Import
import { useSettings } from '@/@core/hooks/useSettings';

import LayoutSection from './LayoutSection';
import MenuSection from './MenuSection';
import ThemingSection from './ThemingSection';

const Toggler = styled(Box)<BoxProps>(({ theme }) => ({
  right: 0,
  top: '50%',
  display: 'flex',
  cursor: 'pointer',
  position: 'fixed',
  padding: theme.spacing(2),
  zIndex: theme.zIndex.modal,
  transform: 'translateY(-50%)',
  backgroundColor: theme.palette.primary.main,
  borderTopLeftRadius: theme.shape.borderRadius,
  borderBottomLeftRadius: theme.shape.borderRadius,
}));

const Drawer = styled(MuiDrawer)<DrawerProps>(({ theme }) => ({
  width: 400,
  zIndex: theme.zIndex.modal,
  '& .MuiFormControlLabel-root': {
    marginRight: '0.6875rem',
  },
  '& .MuiDrawer-paper': {
    border: 0,
    width: 400,
    zIndex: theme.zIndex.modal,
    boxShadow: theme.shadows[9],
  },
}));

const Customizer = () => {
  // ** State
  const [open, setOpen] = useState<boolean>(false);

  // ** Hook
  const { settings, saveSettings } = useSettings();

  const updateSettings = (changes: Partial<Settings>): void => {
    saveSettings({ ...settings, ...changes });
  };

  return (
    <div className='customizer'>
      <Toggler id='customizer-open-button' className='customizer-toggler' onClick={() => setOpen(true)}>
        <CogOutline sx={{ height: 20, width: 20, color: 'common.white' }} />
      </Toggler>
      <Drawer open={open} hideBackdrop anchor='right' variant='persistent'>
        <Box
          className='customizer-header'
          sx={{
            position: 'relative',
            p: (theme) => theme.spacing(3.5, 5),
            borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography variant='h6' sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
            Theme Customizer
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>Customize & Preview in Real Time</Typography>
          <IconButton
            id='customizer-close-button'
            aria-label='Close customizer'
            onClick={() => setOpen(false)}
            sx={{
              right: 20,
              top: '50%',
              position: 'absolute',
              color: 'text.secondary',
              transform: 'translateY(-50%)',
            }}
          >
            <Close fontSize='small' />
          </IconButton>
        </Box>
        <PerfectScrollbar options={{ wheelPropagation: false }}>
          <ThemingSection settings={settings} onChange={updateSettings} />
          <Divider sx={{ m: 0 }} />
          <LayoutSection settings={settings} onChange={updateSettings} />
          <Divider sx={{ m: 0 }} />
          <MenuSection settings={settings} onChange={updateSettings} />
        </PerfectScrollbar>
      </Drawer>
    </div>
  );
};

export default Customizer;
