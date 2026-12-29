import type { Theme } from '@mui/material/styles';

import { dialogBackdrop } from './dialog';

/** A panel from the right is a dialog on the side: it takes the same header, fields and footer. */
const Drawer = (theme: Theme) => ({
  MuiDrawer: {
    styleOverrides: {
      root: {
        '&.MuiDrawer-anchorRight > .MuiBackdrop-root': dialogBackdrop(theme),
      },
      paper: {
        // A form wraps the content and the buttons, so it has to fill the panel to keep the buttons at the bottom
        '& > form': { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 },
      },
    },
  },
});

export default Drawer;
