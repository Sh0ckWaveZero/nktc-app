'use client';

import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { AppFilterTextField } from '@/@core/components/form';
import { Close, Magnify } from '@/@core/components/icon/lucide';
import { CONTROL_DENSITY, TYPE_SCALE } from '@/@core/theme/tokens';

interface ListSearchFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

const ListSearchField = ({ id, label, placeholder, value, onChange }: ListSearchFieldProps) => (
  <AppFilterTextField
    id={id}
    size='small'
    label={label}
    placeholder={placeholder}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    enterKeyHint='search'
    slotProps={{
      input: {
        startAdornment: (
          <InputAdornment position='start'>
            <Magnify sx={{ fontSize: 18 }} />
          </InputAdornment>
        ),
        endAdornment: value ? (
          <InputAdornment position='end'>
            <IconButton id={`${id}-clear`} size='small' edge='end' aria-label='ล้างคำค้นหา' onClick={() => onChange('')}>
              <Close sx={{ fontSize: 16 }} />
            </IconButton>
          </InputAdornment>
        ) : undefined,
      },
    }}
    sx={{
      width: { xs: '100%', sm: 300 },
      '&& .MuiInputBase-root.MuiOutlinedInput-root': {
        minHeight: { xs: CONTROL_DENSITY.field.mobile, sm: CONTROL_DENSITY.field.compact },
        bgcolor: 'background.paper',
      },
      '&& .MuiInputBase-root:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline': {
        borderColor: 'divider',
      },
      '&& .MuiInputBase-input': { py: 0, fontSize: { xs: TYPE_SCALE.bodyLarge.size, sm: TYPE_SCALE.body.size } },
    }}
  />
);

export default ListSearchField;
