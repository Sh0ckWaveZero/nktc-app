import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import { Controller, type Control } from 'react-hook-form';

import { JOB_TITLES } from '@/views/apps/teacher/list/constants';

import type { ProfileFormData } from '../hooks/useProfileForm';
import SettingsTextField from './settings-text-field';

const ACADEMIC_STANDINGS = ['ไม่มีวิทยฐานะ', 'ชำนาญการ', 'ชำนาญการพิเศษ', 'เชี่ยวชาญ', 'เชี่ยวชาญพิเศษ'];

interface EmploymentFieldsProps {
  control: Control<ProfileFormData>;
}

const fields = [
  { name: 'jobTitle', label: 'ตำแหน่ง', options: JOB_TITLES },
  { name: 'academicStanding', label: 'วิทยฐานะ', options: ACADEMIC_STANDINGS },
] as const;

const EmploymentFields = ({ control }: EmploymentFieldsProps) => (
  <>
    {fields.map(({ name, label, options }) => (
      <Grid key={name} size={{ xs: 12, sm: 6 }}>
        <Controller
          name={name}
          control={control}
          render={({ field: { value, onChange } }) => (
            <SettingsTextField id={name} label={label} select value={value} onChange={onChange}>
              <MenuItem value=''>
                <em>เลือก{label}</em>
              </MenuItem>
              {options.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </SettingsTextField>
          )}
        />
      </Grid>
    ))}
  </>
);
export default EmploymentFields;
