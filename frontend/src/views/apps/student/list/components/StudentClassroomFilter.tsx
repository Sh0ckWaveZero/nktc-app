import { useMemo, type SyntheticEvent } from 'react';

import { AppFilterAutocomplete, AppFilterTextField } from '@/@core/components/form';
import type { ClassroomFilterOption } from '@/views/apps/student/list/types';

interface StudentClassroomFilterProps {
  value: ClassroomFilterOption | null;
  classrooms: ClassroomFilterOption[];
  loading: boolean;
  onChange: (event: SyntheticEvent, value: ClassroomFilterOption | null) => void;
}

const StudentClassroomFilter = ({ value, classrooms, loading, onChange }: StudentClassroomFilterProps) => {
  const sortedClassrooms = useMemo(
    () => classrooms.toSorted((a, b) => (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th')),
    [classrooms],
  );
  const isMissingClassrooms = classrooms.length === 0 && !loading;

  return (
    <AppFilterAutocomplete
      id='classroom'
      fullWidth
      disablePortal={false}
      value={value || null}
      options={sortedClassrooms}
      loading={loading}
      onChange={onChange}
      getOptionLabel={(option) => option?.name ?? ''}
      isOptionEqualToValue={(option, selected) => option?.id === selected?.id}
      groupBy={(option) => option.department?.name ?? ''}
      sx={{ '& .MuiAutocomplete-clearIndicator': { visibility: value ? 'visible' : 'hidden' } }}
      renderInput={(params) => (
        <AppFilterTextField
          {...params}
          label='ห้องเรียน'
          placeholder='เลือกห้องเรียน'
          error={isMissingClassrooms}
          helperText={isMissingClassrooms ? 'ไม่พบข้อมูลห้องเรียน' : ''}
          slotProps={{ ...params.slotProps, inputLabel: { shrink: true } }}
        />
      )}
      noOptionsText='ไม่พบข้อมูล'
    />
  );
};

export default StudentClassroomFilter;
