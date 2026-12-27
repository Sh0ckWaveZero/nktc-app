'use client';

import MenuItem from '@mui/material/MenuItem';

import { AppFilterTextField } from '@/@core/components/form';

import { STATUS_OPTIONS, type StatusFilter } from '../settings.utils';

interface StatusFilterFieldProps {
  id: string;
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}

const StatusFilterField = ({ id, value, onChange }: StatusFilterFieldProps) => (
  <AppFilterTextField
    id={id}
    select
    fullWidth
    label='สถานะ'
    placeholder='สถานะ'
    value={value}
    onChange={(event) => onChange(event.target.value as StatusFilter)}
  >
    {STATUS_OPTIONS.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </AppFilterTextField>
);

export default StatusFilterField;
