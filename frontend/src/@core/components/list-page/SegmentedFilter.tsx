import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { alpha, type SxProps, type Theme } from '@mui/material/styles';

import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

export interface SegmentOption<Value extends string> {
  value: Value;
  label: string;
  /** How many rows the option shows. */
  /** Left out while the number is still loading. */
  count?: number;
}

interface SegmentedFilterProps<Value extends string> {
  id: string;
  /** Says what is being filtered. */
  label: string;
  options: SegmentOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  sx?: SxProps<Theme>;
}

/** Switches between a few views of one list, with the size of each. For longer lists of choices use FacetFilter. */
const SegmentedFilter = <Value extends string>({
  id,
  label,
  options,
  value,
  onChange,
  sx,
}: SegmentedFilterProps<Value>) => (
  <ToggleButtonGroup
    id={id}
    aria-label={label}
    value={value}
    exclusive
    size='small'
    onChange={(_, next: Value | null) => {
      if (next) onChange(next);
    }}
    sx={[
      (theme) => ({
        '--segment-inset': SHAPE_TOKENS.inset,
        '--segment-radius': SHAPE_TOKENS.surface,
        display: 'flex',
        width: { xs: '100%', sm: 'fit-content' },
        maxWidth: '100%',
        overflowX: 'auto',
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
        gap: 'var(--segment-inset)',
        p: 'var(--segment-inset)',
        borderRadius: 'var(--segment-radius)',
        backgroundColor: 'action.hover',
        '& .MuiToggleButtonGroup-grouped': {
          flexGrow: 1,
          minHeight: { xs: 44, sm: 32 },
          px: { xs: 1, sm: 3 },
          border: '0 !important',
          borderRadius: 'max(0px, calc(var(--segment-radius) - var(--segment-inset))) !important',
          color: 'text.secondary',
          fontSize: TYPE_SCALE.label.size,
          fontWeight: FONT_WEIGHTS.medium,
          textTransform: 'none',
          whiteSpace: 'nowrap',
          transition: 'background-color 150ms cubic-bezier(0.65, 0, 0.35, 1)',
          '&.Mui-selected': {
            color: 'text.primary',
            backgroundColor: 'background.paper',
            boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.24 : 0.1)}`,
            '&:hover': { backgroundColor: 'background.paper' },
          },
        },
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {options.map((option) => (
      <ToggleButton key={option.value} id={`${id}-${option.value}`} value={option.value}>
        {option.count === undefined ? option.label : `${option.label} (${option.count})`}
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
);

export default SegmentedFilter;
