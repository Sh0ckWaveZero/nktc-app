import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  id: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  'aria-label': string;
}

const SegmentedControl = <T extends string,>({
  value,
  onChange,
  options,
  'aria-label': ariaLabel,
}: SegmentedControlProps<T>) => (
  <ToggleButtonGroup
    value={value}
    exclusive
    size='small'
    aria-label={ariaLabel}
    onChange={(_, nextValue: T | null) => {
      if (nextValue) onChange(nextValue);
    }}
    sx={(theme) => ({
      '--segmented-inset': SHAPE_TOKENS.inset,
      '--segmented-radius': SHAPE_TOKENS.surface,
      maxWidth: '100%',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
      gap: 'var(--segmented-inset)',
      p: 'var(--segmented-inset)',
      borderRadius: 'var(--segmented-radius)',
      backgroundColor: 'action.hover',
      '& .MuiToggleButtonGroup-grouped': {
        minHeight: 32,
        px: 2.5,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        border: '0 !important',
        borderRadius: 'max(0px, calc(var(--segmented-radius) - var(--segmented-inset))) !important',
        color: 'text.secondary',
        fontSize: TYPE_SCALE.label.size,
        fontWeight: FONT_WEIGHTS.medium,
        textTransform: 'none',
        transition: 'background-color 150ms cubic-bezier(0.65, 0, 0.35, 1)',
        '&.Mui-selected': {
          color: 'text.primary',
          backgroundColor: 'background.paper',
          boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.24 : 0.1)}`,
          '&:hover': {
            backgroundColor: 'background.paper',
          },
        },
      },
    })}
  >
    {options.map((option) => (
      <ToggleButton
        key={option.value}
        id={option.id}
        value={option.value}
        aria-label={typeof option.label === 'string' ? undefined : String(option.label)}
      >
        {option.label}
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
);

export default SegmentedControl;
