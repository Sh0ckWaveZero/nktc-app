import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller } from 'react-hook-form';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import type { StudentEditFieldsProps } from '../utils/studentEditForm';
import { FcCalendar } from '@/@core/components/icon/lucide';

const StudentContactFields = ({ control, errors }: StudentEditFieldsProps) => (
  <>
    <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
      <Typography variant='h6' component='h2'>
        ข้อมูลการติดต่อและที่อยู่
      </Typography>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='idCard'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id='student-edit-id-card-field'
            fullWidth
            label='เลขประจำตัวประชาชน'
            placeholder='กรอกเลขประจำตัวประชาชน'
            error={Boolean(errors.idCard)}
            helperText={errors.idCard?.message}
          />
        )}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='birthDate'
        control={control}
        render={({ field: { value, onChange } }) => (
          <ThaiDatePicker
            label='วันเกิด'
            format='dd MMMM yyyy'
            value={value}
            onChange={onChange}
            placeholder='วัน/เดือน/ปี (พ.ศ.)'
            id='student-edit-birth-date-picker'
            slotProps={{
              textField: {
                fullWidth: true,
                input: {
                  endAdornment: <FcCalendar fontSize='1.5rem' />,
                },
              },
            }}
          />
        )}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='phone'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id='student-edit-phone-field'
            fullWidth
            label='เบอร์โทรศัพท์'
            placeholder='กรอกเบอร์โทรศัพท์'
            error={Boolean(errors.phone)}
            helperText={errors.phone?.message}
          />
        )}
      />
    </Grid>

    <Grid size={12}>
      <Controller
        name='addressLine1'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id='student-edit-address-field'
            fullWidth
            label='ที่อยู่'
            placeholder='บ้านเลขที่, หมู่, ซอย, ถนน'
            error={Boolean(errors.addressLine1)}
            helperText={errors.addressLine1?.message}
          />
        )}
      />
    </Grid>
  </>
);

export default StudentContactFields;
