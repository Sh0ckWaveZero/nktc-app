import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { Controller, type Control } from 'react-hook-form';

import JobTitleSelect from '@/views/apps/teacher/list/components/JobTitleSelect';
import type { ProfileFormData } from '../hooks/useProfileForm';

const ACADEMIC_STANDINGS = ['ไม่มีวิทยฐานะ', 'ชำนาญการ', 'ชำนาญการพิเศษ', 'เชี่ยวชาญ', 'เชี่ยวชาญพิเศษ'];

const EmploymentFields = ({ control }: { control: Control<ProfileFormData> }) => (
  <>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='jobTitle'
          control={control}
          render={({ field: { value, onChange } }) => <JobTitleSelect value={value} onChange={onChange} />}
        />
      </FormControl>
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='academicStanding'
          control={control}
          render={({ field: { value, onChange } }) => (
            <>
              <InputLabel id='academicStanding-label'>วิทยฐานะ</InputLabel>
              <Select
                id='academicStanding'
                labelId='academicStanding-label'
                label='วิทยฐานะ'
                value={value}
                onChange={onChange}
              >
                <MenuItem value=''>
                  <em>เลือกวิทยฐานะ</em>
                </MenuItem>
                {ACADEMIC_STANDINGS.map((standing) => (
                  <MenuItem key={standing} value={standing}>
                    {standing}
                  </MenuItem>
                ))}
              </Select>
            </>
          )}
        />
      </FormControl>
    </Grid>
  </>
);

export default EmploymentFields;
