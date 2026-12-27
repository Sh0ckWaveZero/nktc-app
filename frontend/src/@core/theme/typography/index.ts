// ** Theme Type Import
import { Theme } from '@mui/material/styles';
import { FONT_STACKS, FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

const Typography = (theme: Theme) => {
  const heading = (role: keyof typeof TYPE_SCALE) => ({
    fontSize: TYPE_SCALE[role].size,
    fontWeight: TYPE_SCALE[role].weight,
    lineHeight: TYPE_SCALE[role].lineHeight,
    color: theme.palette.text.primary,
  });

  return {
    fontFamily: FONT_STACKS.default,
    fontWeightRegular: FONT_WEIGHTS.regular,
    fontWeightMedium: FONT_WEIGHTS.medium,
    fontWeightBold: FONT_WEIGHTS.bold,
    h1: { ...heading('display'), letterSpacing: '-0.035em' },
    h2: { ...heading('display'), letterSpacing: '-0.025em' },
    h3: { ...heading('pageTitle'), letterSpacing: '-0.02em' },
    h4: { ...heading('sectionTitle'), letterSpacing: '-0.01em' },
    h5: { ...heading('sectionTitle') },
    h6: { ...heading('label') },
    subtitle1: { ...heading('body') },
    subtitle2: { ...heading('label'), color: theme.palette.text.secondary },
    body1: { ...heading('body') },
    body2: { ...heading('label'), color: theme.palette.text.secondary },
    button: { ...heading('label'), textTransform: 'none' as const },
    caption: { ...heading('caption'), color: theme.palette.text.secondary },
    overline: { ...heading('caption'), letterSpacing: '0.06em', textTransform: 'uppercase' as const },
  };
};

export default Typography;
