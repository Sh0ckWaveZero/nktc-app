import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller } from 'react-hook-form';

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
          <TextField
            {...field}
            id='student-edit-id-field'
            fullWidth
            label='รหัสนักเรียน'
            placeholder='กรอกรหัสนักเรียน'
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
          <FormControl fullWidth error={Boolean(errors.title)}>
            <InputLabel id='student-edit-title-label'>คำนำหน้า</InputLabel>
            <Select {...field} id='student-edit-title-select' labelId='student-edit-title-label' label='คำนำหน้า'>
              <MenuItem value='นาย'>นาย</MenuItem>
              <MenuItem value='นางสาว'>นางสาว</MenuItem>
              <MenuItem value='นาง'>นาง</MenuItem>
            </Select>
            {errors.title && <FormHelperText>{errors.title.message}</FormHelperText>}
          </FormControl>
        )}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='firstName'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id='student-edit-first-name-field'
            fullWidth
            label='ชื่อ'
            placeholder='กรอกชื่อ'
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
          <TextField
            {...field}
            id='student-edit-last-name-field'
            fullWidth
            label='นามสกุล'
            placeholder='กรอกนามสกุล'
            error={Boolean(errors.lastName)}
            helperText={errors.lastName?.message}
          />
        )}
      />
    </Grid>
  </>
);

export default StudentPersonalFields;
