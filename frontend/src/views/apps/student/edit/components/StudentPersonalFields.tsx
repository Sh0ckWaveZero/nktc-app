import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { Controller } from 'react-hook-form';

import { AppTextField } from '@/@core/components/form';

import type { StudentEditFieldsProps } from '../utils/studentEditForm';

const StudentPersonalFields = ({ control, errors }: StudentEditFieldsProps) => (
  <>
    <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
      <Typography variant='h6' component='h2'>
        ข้อมูลส่วนตัว
      </Typography>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='studentId'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            id='student-edit-id-field'
            label='รหัสนักเรียน'
            placeholder='กรอกรหัสนักเรียน'
            required
            error={Boolean(errors.studentId)}
            helperText={errors.studentId?.message}
          />
        )}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='title'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            select
            id='student-edit-title-select'
            label='คำนำหน้า'
            required
            error={Boolean(errors.title)}
            helperText={errors.title?.message}
          >
            <MenuItem value='นาย'>นาย</MenuItem>
            <MenuItem value='นางสาว'>นางสาว</MenuItem>
            <MenuItem value='นาง'>นาง</MenuItem>
          </AppTextField>
        )}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='firstName'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            id='student-edit-first-name-field'
            label='ชื่อ'
            placeholder='กรอกชื่อ'
            required
            error={Boolean(errors.firstName)}
            helperText={errors.firstName?.message}
          />
        )}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='lastName'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            id='student-edit-last-name-field'
            label='นามสกุล'
            placeholder='กรอกนามสกุล'
            required
            error={Boolean(errors.lastName)}
            helperText={errors.lastName?.message}
          />
        )}
      />
    </Grid>
  </>
);

export default StudentPersonalFields;
