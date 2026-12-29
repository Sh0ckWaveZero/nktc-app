import { alpha, type Theme } from '@mui/material/styles';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

/** ใช้สีและรูปทรงจาก theme ที่ผู้ใช้เลือกในทุกแท็บ */
export const settingsBorders = (theme: Theme) => ({
  '--settings-divider': theme.palette.divider,
  '--settings-outline': theme.palette.divider,
  '--settings-hover': theme.palette.text.secondary,
  '--settings-accent': alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
  '--settings-success': alpha(theme.palette.success.main, theme.palette.action.selectedOpacity),
  '--settings-surface-radius': SHAPE_TOKENS.surface,
  '--settings-control-radius': SHAPE_TOKENS.control,
});
