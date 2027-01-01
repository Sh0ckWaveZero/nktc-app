// ** MUI Imports
import { Theme } from '@mui/material/styles';

// ** Theme Token Imports
import { MOTION_DURATION } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

// ** Theme Type Import
import { Skin } from '@/@core/layouts/types';

const Menu = (theme: Theme, skin: Skin) => {
  return {
    MuiMenu: {
      defaultProps: {
        transitionDuration: { enter: MOTION_DURATION.fast, exit: MOTION_DURATION.instant },
      },
      styleOverrides: {
        root: {
          '& .MuiMenu-paper': {
            borderRadius: SHAPE_TOKENS.control,
            ...(skin === 'bordered'
              ? {
                  boxShadow: theme.shadows[0],
                  border: `1px solid ${theme.palette.divider}`,
                }
              : {
                  boxShadow: theme.shadows[8],
                  ...theme.applyStyles('dark', {
                    boxShadow: theme.shadows[9],
                  }),
                }),
          },
        },
      },
    },
  };
};

export default Menu;
