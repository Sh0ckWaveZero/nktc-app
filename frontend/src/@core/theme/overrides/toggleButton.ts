import { MOTION_TRANSITION } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

export default {
  MuiToggleButtonGroup: {
    styleOverrides: {
      root: {
        borderRadius: SHAPE_TOKENS.control,
      },
    },
  },
  MuiToggleButton: {
    styleOverrides: {
      root: {
        borderRadius: SHAPE_TOKENS.control,
        transition: `background-color ${MOTION_TRANSITION.control}, border-color ${MOTION_TRANSITION.control}, color ${MOTION_TRANSITION.control}, transform ${MOTION_TRANSITION.control}`,
        '&:active:not(.Mui-disabled)': {
          transform: 'scale(0.98)',
        },
      },
    },
  },
};
