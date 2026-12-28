'use client';

import FacetFilter from '@/@core/components/list-page/FacetFilter';

import { STATUS_OPTIONS, type StatusFilter } from '../settings.utils';

interface StatusFilterFieldProps {
  id: string;
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}

const StatusFilterField = ({ id, value, onChange }: StatusFilterFieldProps) => (
  <FacetFilter
    id={id}
    label='สถานะ'
    options={STATUS_OPTIONS}
    value={value}
    onChange={(next) => onChange(next as StatusFilter)}
  />
);

export default StatusFilterField;
