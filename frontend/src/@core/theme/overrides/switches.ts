// ** MUI Imports
import { Theme } from '@mui/material/styles';

const THUMB_INSET = 1;
// Clickable space around the track, so a small switch is still easy to press
const TRACK_MARGIN = 8;

/** A pill with the thumb inside it. */
const getSwitchSize = (trackWidth: number, trackHeight: number) => {
  const thumb = trackHeight - THUMB_INSET * 2;

  return {
    width: trackWidth + TRACK_MARGIN * 2,
    height: trackHeight + TRACK_MARGIN * 2,
    padding: TRACK_MARGIN,
    '& .MuiSwitch-switchBase': {
      padding: TRACK_MARGIN + THUMB_INSET,
      '&.Mui-checked': { transform: `translateX(${trackWidth - trackHeight}px)` },
    },
    '& .MuiSwitch-thumb': { width: thumb, height: thumb },
    '& .MuiSwitch-track': { borderRadius: trackHeight / 2 },
  };
};

const Switch = (theme: Theme) => {
  return {
    MuiSwitch: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          '&.MuiSwitch-root': getSwitchSize(32, 18),
          '&.MuiSwitch-root.MuiSwitch-sizeSmall': getSwitchSize(24, 14),
          '& .MuiSwitch-switchBase, & .MuiSwitch-switchBase:hover, & .MuiSwitch-switchBase.Mui-checked:hover': {
            backgroundColor: 'transparent',
          },
          '& .MuiSwitch-thumb': {
            boxShadow: 'none',
            backgroundColor: theme.palette.common.white,
            '@media (forced-colors: active)': { backgroundColor: 'CanvasText' },
          },
          '& .MuiSwitch-track': {
            opacity: 1,
            backgroundColor: `rgba(${theme.palette.customColors.main}, 0.24)`,
            '@media (forced-colors: active)': { border: '1px solid CanvasText' },
          },
          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
            opacity: 1,
            backgroundColor: theme.palette.primary.main,
          },
          '& .MuiSwitch-switchBase.Mui-disabled + .MuiSwitch-track': { opacity: 0.5 },
          '& .MuiSwitch-switchBase.Mui-focusVisible + .MuiSwitch-track': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
          },
        },
      },
    },
  };
};

export default Switch;
