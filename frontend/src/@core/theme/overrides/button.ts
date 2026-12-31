// ** MUI Imports
import { Theme } from '@mui/material/styles';

// ** Theme Token Imports
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { CONTROL_DENSITY, FONT_WEIGHTS, MOTION_TRANSITION, TYPE_SCALE } from '@/@core/theme/tokens';

// ** Theme Config Imports
import themeConfig from '@/configs/themeConfig';

const Button = (theme: Theme) => {
  return {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          fontWeight: FONT_WEIGHTS.medium,
          fontFamily: theme.typography.fontFamily,
          fontSize: TYPE_SCALE.body.size,
          minHeight: CONTROL_DENSITY.button.regular,
          borderRadius: SHAPE_TOKENS.control,
          lineHeight: 1.5,
          letterSpacing: '0.3px',
          padding: `${theme.spacing(1, 2.5)}`,
          transition: `background-color ${MOTION_TRANSITION.control}, border-color ${MOTION_TRANSITION.control}, color ${MOTION_TRANSITION.control}, transform ${MOTION_TRANSITION.control}`,
          '&:active:not(:disabled):not(.Mui-disabled)': { transform: 'scale(0.985)' },
          [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
          variants: [
            {
              // ปุ่มรอง: ค่าเดิมของ MUI ใช้สีตัวหนังสือเป็นสีขอบ จึงเข้มกว่าการ์ดและช่องกรอกรอบข้าง
              props: { variant: 'outlined', color: 'inherit' },
              style: {
                borderColor: theme.palette.divider,
                backgroundColor: theme.palette.background.paper,
                '&:hover': { borderColor: theme.palette.divider, backgroundColor: theme.palette.action.hover },
              },
            },
          ],
        },
        contained: {
          boxShadow: 'none',
          padding: `${theme.spacing(1, 3)}`,
          minHeight: CONTROL_DENSITY.button.regular,
        },
        outlined: {
          padding: `${theme.spacing(1, 3)}`,
          minHeight: CONTROL_DENSITY.button.regular,
        },
        sizeSmall: {
          minHeight: CONTROL_DENSITY.button.compact,
          [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
          padding: `${theme.spacing(1, 2.25)}`,
          '&.MuiButton-contained': {
            padding: `${theme.spacing(1, 3.5)}`,
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
          },
          '&.MuiButton-outlined': {
            padding: `${theme.spacing(0.75, 3.25)}`,
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
          },
        },
        sizeLarge: {
          minHeight: CONTROL_DENSITY.button.regular,
          padding: `${theme.spacing(1, 3)}`,
          [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
          '&.MuiButton-contained': {
            padding: `${theme.spacing(1, 3.5)}`,
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
          },
          '&.MuiButton-outlined': {
            padding: `${theme.spacing(1, 3.25)}`,
            [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.button.mobile },
          },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: {
        disableRipple: themeConfig.disableRipple,
      },
    },
  };
};

export default Button;
