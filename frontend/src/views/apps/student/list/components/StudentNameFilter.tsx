import type { SyntheticEvent } from 'react';

import { AppFilterAutocomplete, AppFilterTextField } from '@/@core/components/form';

export type NameOption = string | StudentNameOption;

interface StudentNameOption {
  id: string;
  studentId?: string;
  title?: string;
  fullName?: string;
  account?: StudentNameAccount;
  user?: { account?: StudentNameAccount };
}

interface StudentNameAccount {
  title?: string;
  firstName?: string;
  lastName?: string;
}

const getStudentLabel = (option: NameOption) => {
  if (typeof option === 'string') return option;

  const account = option?.user?.account || option?.account;
  if (account) {
    const { title = '', firstName = '', lastName = '' } = account;
    const label = `${title}${firstName} ${lastName}`.trim();
    if (label) return label;
  }

  if (option?.fullName) {
    return `${option?.title || ''}${option.fullName}`;
  }

  return option?.studentId || option?.id || '';
};

interface StudentNameFilterProps {
  value: NameOption | null;
  students: NameOption[];
  loading: boolean;
  onChange: (event: SyntheticEvent, value: NameOption | null) => void;
  onInputChange: (event: SyntheticEvent, value: string, reason: string) => void;
}

const StudentNameFilter = ({ value, students, loading, onChange, onInputChange }: StudentNameFilterProps) => (
  <AppFilterAutocomplete
    id='studentName'
    fullWidth
    disablePortal={false}
    disableClearable={false}
    value={value || null}
    options={students}
    loading={loading}
    onInputChange={onInputChange}
    onChange={onChange}
    sx={{ '& .MuiAutocomplete-clearIndicator': { visibility: value ? 'visible' : 'hidden' } }}
    getOptionLabel={getStudentLabel}
    isOptionEqualToValue={(option, selected) => {
      if (typeof option === 'string' || typeof selected === 'string') return option === selected;

      return option?.id === selected?.id;
    }}
    renderOption={({ key, ...optionProps }, option) => (
      <li key={typeof option === 'string' ? key : option.id} {...optionProps}>
        {getStudentLabel(option)}
      </li>
    )}
    renderInput={(params) => (
      <AppFilterTextField
        {...params}
        size='small'
        label='ชื่อ-สกุล นักเรียน'
        placeholder='ค้นหาชื่อหรือนามสกุล'
        slotProps={{ ...params.slotProps, inputLabel: { shrink: true } }}
      />
    )}
    noOptionsText='ไม่พบข้อมูล'
  />
);

export default StudentNameFilter;
