// ** MUI Imports
import { Theme } from '@mui/material/styles';
import { MOTION_TRANSITION } from '@/@core/theme/tokens';

const Tabs = (theme: Theme) => {
  return {
    MuiTabs: {
      styleOverrides: {
        indicator: {
          transition: `left ${MOTION_TRANSITION.surface}, top ${MOTION_TRANSITION.surface}, width ${MOTION_TRANSITION.surface}, height ${MOTION_TRANSITION.surface}`,
        },
        vertical: {
          minWidth: 130,
          marginRight: theme.spacing(4),
          borderRight: `1px solid ${theme.palette.divider}`,
          '& .MuiTab-root': {
            minWidth: 130,
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          transition: `color ${MOTION_TRANSITION.control}, background-color ${MOTION_TRANSITION.control}, transform ${MOTION_TRANSITION.control}`,
          '&:active:not(.Mui-disabled)': {
            transform: 'scale(0.985)',
          },
        },
        textColorSecondary: {
          '&.Mui-selected': {
            color: theme.palette.text.secondary,
          },
        },
      },
    },
  };
};

export default Tabs;
