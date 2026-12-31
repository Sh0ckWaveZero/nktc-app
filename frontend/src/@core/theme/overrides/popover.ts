// ** MUI Imports
import { Theme } from '@mui/material/styles';

// ** Theme Type Import
import { MOTION_DURATION } from '@/@core/theme/tokens';
import { Skin } from '@/@core/layouts/types';

const Popover = (theme: Theme, skin: Skin) => {
  return {
    MuiPopover: {
      defaultProps: {
        transitionDuration: { enter: MOTION_DURATION.fast, exit: MOTION_DURATION.instant },
      },
      styleOverrides: {
        root: {
          '& .MuiPopover-paper': {
            boxShadow: theme.shadows[skin === 'bordered' ? 0 : 6],
            ...(skin === 'bordered' && {
              border: `1px solid ${theme.palette.divider}`,
            }),
          },
        },
      },
    },
  };
};

export default Popover;
