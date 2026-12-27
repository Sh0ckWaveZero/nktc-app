'use client';

// ** MUI Imports
import { useTheme } from '@mui/material/styles';

// ** Util Import
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';
import { textShade } from '@/@core/theme/textShade';

export type UseBgColorType = {
  [key: string]: {
    color: string;
    backgroundColor: string;
  };
};

const UseBgColor = () => {
  // ** Hooks
  const theme = useTheme();

  return {
    primaryFilled: {
      color: theme.palette.primary.contrastText,
      backgroundColor: theme.palette.primary.main,
    },
    primaryLight: {
      color: textShade(theme.palette, 'primary'),
      backgroundColor: hexToRGBA(theme.palette.primary.main, 0.12),
    },
    secondaryFilled: {
      color: theme.palette.secondary.contrastText,
      backgroundColor: theme.palette.secondary.main,
    },
    secondaryLight: {
      color: textShade(theme.palette, 'secondary'),
      backgroundColor: hexToRGBA(theme.palette.secondary.main, 0.12),
    },
    successFilled: {
      color: theme.palette.success.contrastText,
      backgroundColor: theme.palette.success.main,
    },
    successLight: {
      color: textShade(theme.palette, 'success'),
      backgroundColor: hexToRGBA(theme.palette.success.main, 0.12),
    },
    errorFilled: {
      color: theme.palette.error.contrastText,
      backgroundColor: theme.palette.error.main,
    },
    errorLight: {
      color: textShade(theme.palette, 'error'),
      backgroundColor: hexToRGBA(theme.palette.error.main, 0.12),
    },
    warningFilled: {
      color: theme.palette.warning.contrastText,
      backgroundColor: theme.palette.warning.main,
    },
    warningLight: {
      color: textShade(theme.palette, 'warning'),
      backgroundColor: hexToRGBA(theme.palette.warning.main, 0.12),
    },
    infoFilled: {
      color: theme.palette.info.contrastText,
      backgroundColor: theme.palette.info.main,
    },
    infoLight: {
      color: textShade(theme.palette, 'info'),
      backgroundColor: hexToRGBA(theme.palette.info.main, 0.12),
    },
    otherFilled: {
      color: theme.palette.other.contrastText,
      backgroundColor: theme.palette.other.main,
    },
    otherLight: {
      color: textShade(theme.palette, 'other'),
      backgroundColor: hexToRGBA(theme.palette.other.main, 0.12),
    },
  };
};

export default UseBgColor;
