import { renderDepartmentGroup } from '@/components/department-options';
import type { SyntheticEvent } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import SettingsField from './settings-field';
import SettingsTextField from './settings-text-field';
import Grid from '@mui/material/Grid';
import { Controller, type Control } from 'react-hook-form';
import { AppTextField } from '@/@core/components/form';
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
      <Controller
        name='idCard'
        control={control}
        render={({ field: { value, onChange } }) => (
          <SettingsTextField
            value={value}
            onChange={onChange}
            type={'number'}
            id='idCard'
            label='รหัสบัตรประจำตัวประชาชน'
            placeholder='รหัสบัตรประจำตัวประชาชน'
          />
        )}
      />
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <SettingsField id={classroomInputId ?? classroomFieldId} label='ครูที่ปรึกษาระดับชั้น'>
        <Autocomplete
          size='small'
          id={classroomInputId ?? classroomFieldId}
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
          renderInput={(params) => <AppTextField {...params} placeholder='เลือกห้องเรียน' />}
          slotProps={{ paper: { sx: { maxHeight: 200 } } }}
          renderGroup={renderDepartmentGroup(classroomOptions)}
          groupBy={(option) => option.department?.name ?? ''}
          noOptionsText='ไม่พบข้อมูล'
        />
      </SettingsField>
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <SettingsField id='birthDate' label='วันเกิด'>
        <Controller
          name='birthDate'
          control={control}
          render={({ field: { value, onChange } }) => (
            <ThaiDatePicker
              label=''
              value={value}
              onChange={onChange}
              format='dd/MM/yyyy'
              maxDate={MAX_BIRTH_DATE}
              slotProps={{
                textField: { id: 'birthDate', fullWidth: true, size: 'small', 'aria-labelledby': 'birthDate-label' },
                htmlInput: { placeholder: 'วัน/เดือน/ปี (พ.ศ.)' },
                input: { endAdornment: <FcCalendar /> },
              }}
            />
          )}
        />
      </SettingsField>
    </Grid>
  </>
);

export default PersonalDetailFields;
