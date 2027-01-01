'use client';

import Box from '@mui/material/Box';
import { CircleCheck, CircleMinus } from 'lucide-react';
import FacetFilter from '@/@core/components/list-page/FacetFilter';

import { STATUS_OPTIONS, type StatusFilter } from '../settings.utils';

interface StatusFilterFieldProps {
  id: string;
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}

const STATUS_ICON_PROPS = { size: 15, strokeWidth: 1.75 } as const;

const STATUS_OPTIONS_WITH_ICONS = STATUS_OPTIONS.map((option) => ({
  ...option,
  icon: (
    <Box
      component='span'
      sx={{ display: 'inline-flex', color: option.value === 'active' ? 'success.main' : 'text.secondary' }}
    >
      {option.value === 'active' ? <CircleCheck {...STATUS_ICON_PROPS} /> : <CircleMinus {...STATUS_ICON_PROPS} />}
    </Box>
  ),
}));

const StatusFilterField = ({ id, value, onChange }: StatusFilterFieldProps) => (
  <FacetFilter
    id={id}
    label='สถานะ'
    options={STATUS_OPTIONS_WITH_ICONS}
    value={value}
    onChange={(next) => onChange(next as StatusFilter)}
  />
);

export default StatusFilterField;
