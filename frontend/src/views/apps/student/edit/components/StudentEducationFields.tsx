import { renderDepartmentGroup } from '@/components/department-options';
import { useMemo } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import Grid from '@mui/material/Grid';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { Controller } from 'react-hook-form';

import { AppTextField } from '@/@core/components/form';
import { useClassrooms, type ClassroomItem } from '@/hooks/queries/useClassrooms';
import type { StudentEditFieldsProps } from '../utils/studentEditForm';

const StudentEducationFields = ({ control, errors }: StudentEditFieldsProps) => {
  const { data: classrooms, isLoading: isClassroomLoading } = useClassrooms();
  const classroomOptions = useMemo(
    () =>
      Array.isArray(classrooms)
        ? classrooms.toSorted((a, b) => (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th'))
        : [],
    [classrooms],
  );

  return (
    <>
      <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
        <Typography variant='h6' component='h2'>
          ข้อมูลการศึกษา
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name='classroom'
          control={control}
          render={({ field: { value, onChange } }) => (
            <Autocomplete
              id='student-edit-classroom-autocomplete'
              value={(value as ClassroomItem) ?? null}
              options={classroomOptions}
              loading={isClassroomLoading}
              onChange={(_, newValue) => onChange(newValue)}
              getOptionLabel={(option) => option.name || ''}
              isOptionEqualToValue={(option, val) => option.id === val.id}
              renderGroup={renderDepartmentGroup(classroomOptions)}
              groupBy={(option: ClassroomItem) => option.department?.name || ''}
              renderInput={(params) => (
                <AppTextField
                  {...params}
                  label='ชั้นเรียน'
                  error={Boolean(errors.classroom)}
                  helperText={errors.classroom?.message as string}
                />
              )}
              renderOption={({ key: _key, ...optionProps }, option) => (
                <ListItem key={option.id} {...optionProps}>
                  <ListItemText primary={option.name} secondary={`${option.level?.levelName || ''}`} />
                </ListItem>
              )}
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name='status'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              select
              id='student-edit-status-select'
              label='สถานะ'
              required
              error={Boolean(errors.status)}
              helperText={errors.status?.message}
            >
              <MenuItem value='normal'>เรียนอยู่</MenuItem>
              <MenuItem value='dropout'>ไม่เรียนแล้ว</MenuItem>
              <MenuItem value='graduated'>จบการศึกษา</MenuItem>
            </AppTextField>
          )}
        />
      </Grid>
    </>
  );
};

export default StudentEducationFields;
