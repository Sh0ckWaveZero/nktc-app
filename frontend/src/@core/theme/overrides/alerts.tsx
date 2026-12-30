import { alpha, type Theme } from '@mui/material/styles';
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react';

import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

type AlertSeverity = 'success' | 'info' | 'warning' | 'error';

const ALERT_SEVERITIES: AlertSeverity[] = ['success', 'info', 'warning', 'error'];
const ALERT_ICON_PROPS = { size: 18, strokeWidth: 2, 'aria-hidden': true } as const;

/** ใช้ชุดสีเดียวกับ StatusBadge เพื่อให้อินเทอร์เฟซสอดคล้องกันทั้ง Light และ Dark mode */
const ALERT_TONES: Record<AlertSeverity, { light: readonly [string, string]; dark: readonly [string, string] }> = {
  success: DESIGN_COLORS.softStatus.success,
  info: DESIGN_COLORS.softStatus.info,
  warning: DESIGN_COLORS.softStatus.warning,
  error: DESIGN_COLORS.softStatus.error,
};

const createStandardStyle = (theme: Theme, severity: AlertSeverity) => {
  const { light, dark } = ALERT_TONES[severity];
  return {
    color: light[1],
    backgroundColor: light[0],
    border: `1px solid ${alpha(light[1], 0.2)}`,
    '& .MuiAlertTitle-root': { color: light[1] },
    '& .MuiAlert-icon': { color: light[1] },
    ...theme.applyStyles('dark', {
      color: dark[1],
      backgroundColor: dark[0],
      borderColor: alpha(dark[1], 0.26),
      '& .MuiAlertTitle-root': { color: dark[1] },
      '& .MuiAlert-icon': { color: dark[1] },
    }),
  };
};

const createOutlinedStyle = (theme: Theme, severity: AlertSeverity) => {
  const { light, dark } = ALERT_TONES[severity];
  return {
    color: light[1],
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${alpha(light[1], 0.36)}`,
    '& .MuiAlertTitle-root': { color: light[1] },
    '& .MuiAlert-icon': { color: light[1] },
    ...theme.applyStyles('dark', {
      color: dark[1],
      backgroundColor: theme.palette.background.paper,
      borderColor: alpha(dark[1], 0.4),
      '& .MuiAlertTitle-root': { color: dark[1] },
      '& .MuiAlert-icon': { color: dark[1] },
    }),
  };
};

const Alert = (theme: Theme) => ({
  MuiAlert: {
    defaultProps: {
      iconMapping: {
        success: <CircleCheck {...ALERT_ICON_PROPS} />,
        info: <Info {...ALERT_ICON_PROPS} />,
        warning: <TriangleAlert {...ALERT_ICON_PROPS} />,
        error: <CircleX {...ALERT_ICON_PROPS} />,
      },
    },
    variants: [
      ...ALERT_SEVERITIES.map((severity) => ({
        props: { variant: 'standard' as const, severity },
        style: createStandardStyle(theme, severity),
      })),
      ...ALERT_SEVERITIES.map((severity) => ({
        props: { variant: 'outlined' as const, severity },
        style: createOutlinedStyle(theme, severity),
      })),
      {
        props: { variant: 'filled' as const },
        style: {
          boxShadow: 'none',
          border: 'none',
          fontWeight: 500,
        },
      },
    ],
    styleOverrides: {
      root: {
        boxShadow: 'none',
        borderRadius: SHAPE_TOKENS.surface,
        padding: theme.spacing(3, 4),
        alignItems: 'flex-start',
        fontSize: '0.875rem',
        lineHeight: 1.5,
        '& .MuiAlertTitle-root': {
          fontSize: '0.875rem',
          fontWeight: 600,
          lineHeight: 1.4,
          marginTop: 0,
          marginBottom: theme.spacing(0.75),
        },
        '& a': {
          fontWeight: 600,
          color: 'inherit',
          textDecoration: 'underline',
          textUnderlineOffset: '2px',
        },
      },
      icon: {
        padding: 0,
        marginTop: 1,
        marginRight: theme.spacing(2.5),
        opacity: 1,
        alignItems: 'center',
      },
      message: {
        padding: 0,
        flex: 1,
        minWidth: 0,
        overflow: 'visible',
      },
      action: {
        padding: 0,
        marginRight: 0,
        marginLeft: theme.spacing(3),
        alignItems: 'center',
        flexShrink: 0,
        '& .MuiButton-root': {
          color: 'inherit',
          fontWeight: 600,
          whiteSpace: 'nowrap',
        },
      },
    },
  },
});

export default Alert;
