'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { FormEvent } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { Magnify } from '@/@core/components/icon/lucide';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';

interface ClassroomChoice {
  id: string;
  name: string;
}

interface TableHeaderProps<Form extends FieldValues> {
  control: Control<Form>;
  classrooms: ClassroomChoice[];
  classroomLoading: boolean;
  searchText: string;
  onSearchTextChange: (value: string) => void;
  dateField?: { name: FieldPath<Form>; label: string };
  isPending: boolean;
  onSubmit: () => void;
  /** Passed only while there is something to clear */
  onClear?: () => void;
}

/** The search of the goodness and badness reports, which loads only when it is submitted. */
const TableHeader = <Form extends FieldValues>({
  control,
  classrooms,
  classroomLoading,
  searchText,
  onSearchTextChange,
  dateField,
  isPending,
  onSubmit,
  onClear,
}: TableHeaderProps<Form>) => {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isPending) onSubmit();
  };

  return (
    <Box component='form' onSubmit={submit}>
      <ListFilterBar id='behavior-report-filters' onReset={onClear}>
        <ListSearchField
          id='behavior-report-search-input'
          label='ค้นหานักเรียน'
          placeholder='ชื่อหรือรหัสนักเรียน'
          value={searchText}
          onChange={onSearchTextChange}
        />
        <Controller
          name={'classroom' as FieldPath<Form>}
          control={control}
          render={({ field: { value, onChange } }) => (
            <FacetFilter
              id='behavior-report-classroom-filter'
              label='ชั้นเรียน'
              single
              loading={classroomLoading}
              options={classrooms.map(({ id, name }) => ({ value: id, label: name }))}
              value={value?.id ? [value.id] : []}
              onChange={([classroomId]) => onChange(classrooms.find(({ id }) => id === classroomId) ?? null)}
            />
          )}
        />
        {dateField && (
          <Controller
            name={dateField.name}
            control={control}
            render={({ field: { value, onChange } }) => (
              <Box sx={{ width: { xs: '100%', sm: 220 } }}>
                <ThaiDatePicker density='compact' label={dateField.label} value={value} onChange={onChange} />
              </Box>
            )}
          />
        )}
        <Button
          id='behavior-report-submit-button'
          type='submit'
          variant='contained'
          size='small'
          loading={isPending}
          startIcon={<Magnify />}
          sx={{ minHeight: { xs: 44, sm: 36 }, width: { xs: '100%', sm: 'auto' } }}
        >
          แสดงรายงาน
        </Button>
      </ListFilterBar>
    </Box>
  );
};

export default TableHeader;
