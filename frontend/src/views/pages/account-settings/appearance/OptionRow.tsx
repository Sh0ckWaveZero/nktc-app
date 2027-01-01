import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

interface OptionRowProps<Value extends string | number> {
  /** Starts the ids of the row and its options. */
  id: string;
  label: string;
  value: Value;
  options: { value: Value; label: string; icon?: ReactNode }[];
  onChange: (value: Value) => void;
}

/** A label with a segmented control beside it, or above it when the card is narrow. */
const OptionRow = <Value extends string | number>({ id, label, value, options, onChange }: OptionRowProps<Value>) => (
  <Box
    id={`${id}-row`}
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(0, 22rem)' },
      alignItems: 'center',
      gap: 2,
    }}
  >
    <Typography id={`${id}-label`} sx={{ fontWeight: 500 }}>
      {label}
    </Typography>
    <ToggleButtonGroup
      id={id}
      sx={{
        '&& .MuiToggleButtonGroup-grouped': {
          borderColor: 'var(--settings-outline)',
          '&:hover': { borderColor: 'var(--settings-hover)', zIndex: 1 },
        },
      }}
      exclusive
      fullWidth
      color='primary'
      value={value}
      aria-labelledby={`${id}-label`}
      onChange={(_event, next: Value | null) => next !== null && onChange(next)}
    >
      {options.map((option) => (
        <ToggleButton
          key={option.value}
          id={`${id}-${String(option.value).replace('.', '-')}`}
          value={option.value}
          sx={{ gap: 1.5, minHeight: 44, px: 2, textTransform: 'none', lineHeight: 1.3 }}
        >
          {option.icon}
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  </Box>
);

export default OptionRow;
