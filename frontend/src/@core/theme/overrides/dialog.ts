// ** MUI Imports
import { Theme } from '@mui/material/styles';

// ** Util Import
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';
import { FONT_WEIGHTS, MOTION_DURATION, MOTION_EASING, TYPE_SCALE } from '@/@core/theme/tokens';

export const dialogBackdrop = (theme: Theme) => ({
  backgroundColor: `rgba(${theme.palette.customColors.main}, 0.4)`,
  backdropFilter: 'blur(3px)',
  transition: `opacity ${MOTION_DURATION.base}ms ${MOTION_EASING.standard}, backdrop-filter ${MOTION_DURATION.base}ms ${MOTION_EASING.standard}`,
  ...theme.applyStyles('dark', {
    backgroundColor: hexToRGBA(theme.palette.background.default, 0.7),
  }),
});

/** Fields in a dialog carry their label above the box instead of on its border. */
const labelAbove = (theme: Theme) => ({
  '& .MuiInputLabel-outlined, & .MuiPickersTextField-root > .MuiInputLabel-root': {
    position: 'static',
    transform: 'none !important',
    maxWidth: '100%',
    marginBottom: theme.spacing(1.5),
    whiteSpace: 'normal',
    fontSize: TYPE_SCALE.body.size,
    fontWeight: FONT_WEIGHTS.medium,
    lineHeight: TYPE_SCALE.body.lineHeight,
    pointerEvents: 'auto',
    '&, &.Mui-focused': { color: theme.palette.text.primary },
    '& .MuiFormLabel-asterisk, & .MuiInputLabel-asterisk': { color: theme.palette.error.main },
    '&.Mui-error': { color: theme.palette.error.main },
    '&.Mui-disabled': { color: theme.palette.text.disabled, backgroundColor: 'transparent' },
  },
  // The gap in the border is only there for the label
  '& .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-notchedOutline': {
    top: 0,
    '& legend': { display: 'none' },
  },
  // The date reads from the left like every other field
  '& .MuiPickersSectionList-root': { justifyContent: 'flex-start' },
  // MUI hides the placeholder while the label rests on it
  '& .MuiInputLabel-root[data-shrink="false"] + .MuiInputBase-root .MuiInputBase-input::placeholder': {
    opacity: '0.6 !important',
  },
});

const Dialog = (theme: Theme) => {
  return {
    MuiDialog: {
      defaultProps: {
        transitionDuration: { enter: MOTION_DURATION.base, exit: MOTION_DURATION.fast },
      },
      styleOverrides: {
        root: {
          '& > .MuiBackdrop-root': dialogBackdrop(theme),
        },
        paper: {
          boxShadow: 'none',
          border: `1px solid ${theme.palette.divider}`,
          // A form wraps the content and the buttons, so it has to pass the height limit on for the content to scroll
          '& > form': { display: 'flex', flexDirection: 'column', minHeight: 0 },
          '&:not(.MuiDialog-paperFullScreen)': {
            '@media (max-width:599px)': {
              margin: theme.spacing(4),
              width: `calc(100% - ${theme.spacing(8)})`,
              maxWidth: `calc(100% - ${theme.spacing(8)}) !important`,
            },
          },
          '& > .MuiList-root': {
            paddingLeft: theme.spacing(1),
            paddingRight: theme.spacing(1),
          },
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          padding: theme.spacing(5),
          fontSize: TYPE_SCALE.bodyLarge.size,
          lineHeight: TYPE_SCALE.bodyLarge.lineHeight,
          fontWeight: FONT_WEIGHTS.semibold,
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: theme.spacing(1, 5, 5),
          [theme.breakpoints.down('sm')]: { padding: theme.spacing(1, 4, 4) },
          ...labelAbove(theme),
          '& + .MuiDialogContent-root': {
            paddingTop: 0,
          },

          // Styling for Mobile Date Picker starts
          '& .PrivatePickersToolbar-root': {
            padding: theme.spacing(4, 5),
            color: theme.palette.primary.contrastText,
            backgroundColor: theme.palette.primary.main,
            '& .MuiTypography-root': {
              color: theme.palette.primary.contrastText,
            },
            '& span.MuiTypography-overline': {
              fontSize: '1rem',
              lineHeight: '24px',
              letterSpacing: '0.15px',
            },
            '& ~ div[class^="css-"] > div[class^="css-"]': {
              marginTop: theme.spacing(6),
              marginBottom: theme.spacing(6),
              '& > div[class^="css-"]': {
                backgroundColor: theme.palette.grey[50],
                ...theme.applyStyles('dark', {
                  backgroundColor: theme.palette.customColors.tableHeaderBg,
                }),
                '& ~ .MuiIconButton-root span.MuiTypography-caption': {
                  color: 'inherit',
                },
              },
            },
            '& .PrivateTimePickerToolbar-hourMinuteLabel': {
              alignItems: 'center',
              '& > .MuiButton-root span.MuiTypography-root': {
                fontWeight: 300,
                lineHeight: '72px',
                fontSize: '3.75rem',
                letterSpacing: '-0.5px',
              },
              '& > .MuiTypography-root': {
                color: hexToRGBA(theme.palette.primary.contrastText, 0.54),
                '& + .MuiButton-root > span.MuiTypography-root': {
                  color: hexToRGBA(theme.palette.primary.contrastText, 0.54),
                },
              },
            },
            '& .PrivateTimePickerToolbar-ampmSelection span.MuiTypography-root:not(.Mui-selected)': {
              color: hexToRGBA(theme.palette.primary.contrastText, 0.54),
            },
          },

          // Styling for Mobile Date Picker ends
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          '&:not(.MuiPickersLayout-actionBar)': {
            flexShrink: 0,
            gap: theme.spacing(2),
            justifyContent: 'flex-end',
            padding: theme.spacing(3, 5),
            borderTop: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.customColors.tableHeaderBg,
            '& > :not(style) ~ :not(style)': { marginLeft: 0 },
            '& > .MuiButton-outlined.MuiButton-colorInherit': {
              borderColor: `rgba(${theme.palette.customColors.main}, 0.22)`,
              backgroundColor: theme.palette.background.paper,
              '&:hover': { backgroundColor: theme.palette.action.hover },
            },
            [theme.breakpoints.down('sm')]: {
              padding: theme.spacing(3, 4),
              '& > .MuiButton-root': { flex: 1 },
            },
          },
          '&.dialog-actions-dense': {
            padding: theme.spacing(2.5),
            paddingTop: 0,
          },
        },
      },
    },
  };
};

export default Dialog;
