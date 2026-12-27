import { Box, FormControl, InputLabel, MenuItem, Select, type SelectChangeEvent } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface CheckInSelectProps {
  /** Prefix of every id in the field, e.g. `checkin-classroom`. */
  idPrefix: string;
  label: string;
  value: string;
  options: { key: string; value: string; label: string }[];
  emptyText?: string;
  isMobile: boolean;
  size: 'small' | 'medium';
  fontSize: string;
  height: string;
  onChange: (event: SelectChangeEvent) => void;
}

const CheckInSelect = ({
  idPrefix,
  label,
  value,
  options,
  emptyText,
  isMobile,
  size,
  fontSize,
  height,
  onChange,
}: CheckInSelectProps) => (
  <Box
    id={`${idPrefix}-controls`}
    sx={{
      display: 'flex',
      alignItems: 'center',
      flex: 1,
      width: '100%',
      minWidth: 'auto',
      maxWidth: 'none',
    }}
  >
    <FormControl id={`${idPrefix}-form`} fullWidth size={size}>
      <InputLabel id={`${idPrefix}-label`} size={size}>
        {label}
      </InputLabel>
      <Select
        labelId={`${idPrefix}-label`}
        id={`${idPrefix}-select`}
        value={value}
        label={label}
        onChange={onChange}
        size={size}
        displayEmpty={emptyText !== undefined}
        MenuProps={{
          slotProps: {
            paper: {
              sx: {
                borderRadius: SHAPE_TOKENS.surface,
                backgroundColor: 'background.paper',
                zIndex: 1300,
              },
            },
          },
        }}
        sx={{
          height,
          borderRadius: SHAPE_TOKENS.control,
          backgroundColor: 'background.paper',
          '& .MuiSelect-select': {
            display: 'flex',
            alignItems: 'center',
          },
        }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.key}
            value={option.value}
            sx={{
              fontSize,
              py: 1.5,
              px: 2.5,
              borderRadius: SHAPE_TOKENS.compact,
              mx: isMobile ? 1 : 1.5,
              mb: 0.5,
              minHeight: isMobile ? 'auto' : '40px',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            {option.label}
          </MenuItem>
        ))}
        {options.length === 0 && emptyText && (
          <MenuItem
            disabled
            sx={{
              fontSize,
              py: 2,
              px: 3,
              fontStyle: 'italic',
              color: 'text.secondary',
              borderRadius: SHAPE_TOKENS.compact,
              mx: isMobile ? 1 : 1.5,
              mb: 1,
            }}
          >
            {emptyText}
          </MenuItem>
        )}
      </Select>
    </FormControl>
  </Box>
);

export default CheckInSelect;
