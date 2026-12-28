import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Fade from '@mui/material/Fade';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { memo } from 'react';
import { Controller } from 'react-hook-form';
import { PatternFormat } from 'react-number-format';
import { AppTextField } from '@/@core/components/form';
import { useEditTeacherForm } from '@/hooks/features/teacher/useEditTeacherForm';
import IconifyIcon from '@/@core/components/icon';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { FcCalendar } from '@/@core/components/icon/lucide';
import { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';
import { JOB_TITLES, STATUS_OPTIONS } from '@/views/apps/teacher/list/constants';

interface DialogEditUserInfoProps {
  show: boolean;
  data: Teacher | null;
  onClose: () => void;
  onSubmitForm: (data: Teacher) => Promise<void> | void;
}

const MAX_BIRTH_DATE = new Date();

const DialogEditUserInfo = ({ show, data, onClose, onSubmitForm }: DialogEditUserInfoProps) => {
  const { control, errors, handleSubmit, reset } = useEditTeacherForm(data);

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = handleSubmit((formData) => {
    const teacherData: Teacher = {
      id: data?.id ?? '',
      username: formData.username,
      email: data?.email ?? '',
      role: data?.role ?? '',
      firstName: formData.firstName,
      lastName: formData.lastName,
      idCard: formData.idCard,
      birthDate: formData.birthDate,
      jobTitle: formData.jobTitle,
      status: formData.status,
      accountId: data?.accountId,
      teacherId: data?.teacherId,
    };
    onSubmitForm(teacherData);
  });

  return (
    <Dialog
      fullWidth
      open={show}
      maxWidth='md'
      scroll='body'
      onClose={handleClose}
      slots={{ transition: Fade }}
      aria-labelledby='dialog-edit-user-info-title'
    >
      <form onSubmit={onSubmit}>
        <DialogContent
          sx={{
            position: 'relative',
            pb: { xs: 3, sm: 5 },
            px: { xs: 2.5, sm: 5 },
            pt: { xs: 5, sm: 7 },
          }}
        >
          <IconButton
            size='small'
            onClick={handleClose}
            sx={{ position: 'absolute', right: '1rem', top: '1rem' }}
            aria-label='ปิด'
          >
            <IconifyIcon icon='mdi:close' />
          </IconButton>

          <Box sx={{ mb: { xs: 4, sm: 5 }, textAlign: 'center' }}>
            <Typography id='dialog-edit-user-info-title' variant='h5' sx={{ mb: 3 }}>
              แก้ไขข้อมูลของครู/อาจารย์
            </Typography>
          </Box>

          <Grid container spacing={{ xs: 2.5, sm: 3 }}>
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name='firstName'
                control={control}
                render={({ field }) => (
                  <AppTextField
                    {...field}
                    id='firstName'
                    label='ชื่อ'
                    placeholder='ป้อนชื่อ'
                    error={Boolean(errors.firstName)}
                    helperText={errors.firstName?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name='lastName'
                control={control}
                render={({ field }) => (
                  <AppTextField
                    {...field}
                    id='lastName'
                    label='นามสกุล'
                    placeholder='ป้อนนามสกุล'
                    error={Boolean(errors.lastName)}
                    helperText={errors.lastName?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid size={12}>
              <Controller
                name='username'
                control={control}
                render={({ field }) => (
                  <AppTextField
                    {...field}
                    id='username'
                    label='ชื่อผู้ใช้งาน'
                    placeholder='ป้อนชื่อผู้ใช้งาน'
                    disabled
                    error={Boolean(errors.username)}
                    helperText={errors.username?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name='idCard'
                control={control}
                render={({ field }) => (
                  <PatternFormat
                    {...field}
                    id='idCard'
                    label='เลขที่บัตรประจำตัวประชาชน'
                    format='# #### ##### ## #'
                    allowEmptyFormatting
                    mask='x'
                    customInput={AppTextField}
                    error={Boolean(errors.idCard)}
                    helperText={errors.idCard?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name='birthDate'
                control={control}
                render={({ field }) => (
                  <ThaiDatePicker
                    {...field}
                    id='birthDate'
                    label='วันเกิด'
                    value={field.value ? new Date(field.value) : null}
                    onChange={(newValue) => field.onChange(newValue)}
                    format='d MMMM yyyy'
                    maxDate={MAX_BIRTH_DATE}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(errors.birthDate),
                        helperText: errors.birthDate?.message,
                      },
                      htmlInput: {
                        placeholder: 'วัน/เดือน/ปี (พ.ศ.)',
                      },
                      input: {
                        endAdornment: <FcCalendar />,
                      },
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name='jobTitle'
                control={control}
                render={({ field }) => (
                  <AppTextField {...field} id='jobTitle' select label='ตำแหน่ง' error={Boolean(errors.jobTitle)}>
                    {JOB_TITLES.map((title) => (
                      <MenuItem key={title} value={title}>
                        {title}
                      </MenuItem>
                    ))}
                  </AppTextField>
                )}
              />
            </Grid>

            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name='status'
                control={control}
                render={({ field }) => (
                  <AppTextField {...field} id='status' select label='สถานะบัญชีใช้งาน' error={Boolean(errors.status)}>
                    {STATUS_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </AppTextField>
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          sx={{
            justifyContent: 'center',
            px: { xs: 2.5, sm: 5 },
            pb: { xs: 3, sm: 5 },
          }}
        >
          <Button variant='contained' sx={{ mr: 1 }} type='submit'>
            บันทึกการเปลี่ยนแปลง
          </Button>
          <Button variant='outlined' color='secondary' onClick={handleClose}>
            ยกเลิก
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default memo(DialogEditUserInfo);
