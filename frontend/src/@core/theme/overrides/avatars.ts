// ** MUI Imports
import { Theme } from '@mui/material/styles';

// ** Theme Token Imports
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

const Avatar = (theme: Theme) => {
  return {
    MuiAvatar: {
      styleOverrides: {
        colorDefault: {
          color: theme.palette.text.secondary,
          backgroundColor: theme.palette.grey[200],
          ...theme.applyStyles('dark', {
            backgroundColor: theme.palette.grey[700],
          }),
        },
        rounded: {
          borderRadius: SHAPE_TOKENS.control,
        },
      },
    },
    MuiAvatarGroup: {
      styleOverrides: {
        root: {
          justifyContent: 'flex-end',
          '.MuiCard-root & .MuiAvatar-root': {
            borderColor: theme.palette.background.paper,
          },
        },
      },
    },
  };
};

export default Avatar;
