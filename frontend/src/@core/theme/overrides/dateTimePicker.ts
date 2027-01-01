// ** MUI Imports
import { Theme } from '@mui/material/styles';
import { CONTROL_DENSITY, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { fieldOutline } from './field-outline';

const DateTimePicker = (theme: Theme) => {
  return {
    MuiPickersTextField: {
      styleOverrides: { root: { fontFamily: theme.typography.fontFamily } },
    },
    MuiPickersInputBase: {
      styleOverrides: {
        root: {
          minHeight: CONTROL_DENSITY.field.regular,
          alignItems: 'center',
          [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.field.mobile },
        },
        input: {
          fontFamily: theme.typography.fontFamily,
          fontSize: TYPE_SCALE.body.size,
          [theme.breakpoints.down('sm')]: { fontSize: '1rem' },
        },
        sectionsContainer: {
          paddingBlock: 0,
          [theme.breakpoints.down('sm')]: { fontSize: '1rem' },
          '&.MuiPickersInputBase-inputSizeSmall': { minHeight: CONTROL_DENSITY.field.compact },
        },
      },
    },
    MuiPickersOutlinedInput: {
      styleOverrides: {
        root: {
          boxSizing: 'border-box',
          height: CONTROL_DENSITY.field.regular,
          minHeight: CONTROL_DENSITY.field.regular,
          borderRadius: SHAPE_TOKENS.control,
          ...fieldOutline(theme, 'MuiPickersOutlinedInput'),
          '&.MuiPickersInputBase-inputSizeSmall': {
            height: CONTROL_DENSITY.field.compact,
            minHeight: CONTROL_DENSITY.field.compact,
          },
          [theme.breakpoints.down('sm')]: {
            height: CONTROL_DENSITY.field.mobile,
            minHeight: CONTROL_DENSITY.field.mobile,
            '&.MuiPickersInputBase-inputSizeSmall': {
              height: CONTROL_DENSITY.field.mobile,
              minHeight: CONTROL_DENSITY.field.mobile,
            },
          },
        },
        input: {
          fontFamily: theme.typography.fontFamily,
          fontSize: TYPE_SCALE.body.size,
          paddingBlock: 0,
          [theme.breakpoints.down('sm')]: { fontSize: '1rem' },
        },
      },
    },
    MuiPickerPopper: {
      styleOverrides: {
        paper: { borderRadius: SHAPE_TOKENS.surface },
      },
    },
    MuiCalendarPicker: {
      styleOverrides: {
        root: {
          '& [role="presentation"]': {
            fontWeight: 400,
            '& .PrivatePickersFadeTransitionGroup-root + .PrivatePickersFadeTransitionGroup-root > div': {
              marginRight: 0,
            },
            '& .MuiIconButton-sizeSmall': {
              padding: theme.spacing(0.5),
            },
            '& + div .MuiIconButton-root:not(.Mui-disabled)': {
              color: theme.palette.text.secondary,
            },
          },
          '& .PrivatePickersSlideTransition-root': {
            minHeight: 240,
          },
        },
      },
    },
    MuiPickersDay: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          borderRadius: SHAPE_TOKENS.control,
        },
      },
    },
    MuiClockPicker: {
      styleOverrides: {
        arrowSwitcher: {
          '& .MuiIconButton-root:not(.Mui-disabled)': {
            color: theme.palette.text.secondary,
          },
          '& + div': {
            '& > div': {
              backgroundColor: theme.palette.grey[50],
              ...theme.applyStyles('dark', {
                backgroundColor: theme.palette.background.default,
              }),
              '& ~ .MuiIconButton-root span.MuiTypography-caption': {
                color: 'inherit',
              },
            },
          },
        },
      },
    },
    MuiMonthPicker: {
      styleOverrides: {
        root: {
          '& > .MuiTypography-root.Mui-selected': {
            fontSize: '1rem',
          },
        },
      },
    },
  };
};

export default DateTimePicker;
