import type { SyntheticEvent } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { Controller, type Control } from 'react-hook-form';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import type { ClassroomOption, ProfileFormData } from '../hooks/useProfileForm';
import { FcCalendar } from '@/@core/components/icon/lucide';

const MAX_BIRTH_DATE = new Date();

interface PersonalDetailFieldsProps {
  control: Control<ProfileFormData>;
  classroomFieldId: string;
  classroomInputId?: string;
  classroomOptions: ClassroomOption[];
  selectedClassrooms: ClassroomOption[];
  isLoadingClassrooms: boolean;
  onClassroomChange: (event: SyntheticEvent, value: ClassroomOption[]) => void;
}

const PersonalDetailFields = ({
  control,
  classroomFieldId,
  classroomInputId,
  classroomOptions,
  selectedClassrooms,
  isLoadingClassrooms,
  onClassroomChange,
}: PersonalDetailFieldsProps) => (
  <>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='idCard'
          control={control}
          render={({ field: { value, onChange } }) => (
            <TextField
              fullWidth
              value={value}
              onChange={onChange}
              type={'number'}
              id='idCard'
              label='รหัสบัตรประจำตัวประชาชน'
              placeholder='รหัสบัตรประจำตัวประชาชน'
            />
          )}
        />
      </FormControl>
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <Autocomplete
        id={classroomFieldId}
        multiple
        limitTags={15}
        value={selectedClassrooms}
        options={classroomOptions}
        loading={isLoadingClassrooms}
        onChange={onClassroomChange}
        getOptionLabel={(option) => option?.name ?? ''}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        renderOption={({ key: _key, ...optionProps }, option) => (
          <li key={option.id} {...optionProps}>
            {option.name}
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            id={classroomInputId ?? params.id}
            label='ครูที่ปรึกษาระดับชั้น'
            placeholder='เลือกห้องเรียน'
            slotProps={{
              ...params.slotProps,
              inputLabel: { ...params.slotProps?.inputLabel, shrink: true },
            }}
          />
        )}
        slotProps={{ paper: { sx: { maxHeight: 200 } } }}
        groupBy={(option) => option.department?.name ?? ''}
        noOptionsText='ไม่พบข้อมูล'
      />
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='birthDate'
          control={control}
          render={({ field: { value, onChange } }) => (
            <ThaiDatePicker
              label='วันเกิด'
              value={value}
              onChange={onChange}
              format='dd/MM/yyyy'
              maxDate={MAX_BIRTH_DATE}
              slotProps={{
                textField: { id: 'birthDate', fullWidth: true },
                htmlInput: { placeholder: 'วัน/เดือน/ปี (พ.ศ.)' },
                input: { endAdornment: <FcCalendar /> },
              }}
            />
          )}
        />
      </FormControl>
    </Grid>
  </>
);

export default PersonalDetailFields;
