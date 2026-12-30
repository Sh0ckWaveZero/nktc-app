import type { ReactNode } from 'react';
import type { CheckboxProps } from '@mui/material/Checkbox';
import type { Theme } from '@mui/material/styles';
import { Check, Minus } from 'lucide-react';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { OUTLINE_ALPHA } from './input';

const BOX_SIZE = 16;
const MARK = { size: 14, strokeWidth: 2.5, 'aria-hidden': true } as const;

/** Around the box, so the area that takes the press stays the size it was with the larger MUI icon. */
const PADDING = { small: 11, medium: 13, large: 13 } as const;

const box = (mark?: ReactNode) => <span className='app-checkbox-box'>{mark}</span>;

const Checkbox = (theme: Theme) => ({
  MuiCheckbox: {
    defaultProps: {
      disableRipple: true,
      icon: box(),
      checkedIcon: box(<Check {...MARK} />),
      indeterminateIcon: box(<Minus {...MARK} />),
    },
    styleOverrides: {
      root: ({ ownerState }: { ownerState: CheckboxProps }) => {
        const { color = 'primary', size = 'medium' } = ownerState;
        const palettes = theme.palette as unknown as Record<string, { main: string; contrastText: string } | undefined>;
        const tone = palettes[color] ?? theme.palette.primary;

        return {
          padding: PADDING[size as keyof typeof PADDING] ?? PADDING.medium,
          '&:hover': { backgroundColor: 'transparent' },
          '& .app-checkbox-box': {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxSizing: 'border-box',
            width: BOX_SIZE,
            height: BOX_SIZE,
            border: `1px solid rgba(${theme.palette.customColors.main}, ${OUTLINE_ALPHA[theme.palette.mode]})`,
            borderRadius: SHAPE_TOKENS.compact,
            transition: theme.transitions.create(['background-color', 'border-color', 'box-shadow'], { duration: 150 }),
          },
          '&:hover .app-checkbox-box': { borderColor: tone.main },
          '&.Mui-checked .app-checkbox-box, &.MuiCheckbox-indeterminate .app-checkbox-box': {
            borderColor: tone.main,
            backgroundColor: tone.main,
            color: tone.contrastText,
          },
          '&.Mui-focusVisible .app-checkbox-box': {
            borderColor: tone.main,
            boxShadow: `0 0 0 3px color-mix(in srgb, ${tone.main} 40%, transparent)`,
            '@media (forced-colors: active)': {
              outline: '2px solid Highlight',
              outlineOffset: 2,
            },
          },
          '&.Mui-disabled .app-checkbox-box': { opacity: 0.5 },
        };
      },
    },
  },
});

export default Checkbox;
