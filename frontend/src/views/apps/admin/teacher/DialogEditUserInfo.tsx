import { memo, useState, type ReactNode } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { PatternFormat } from 'react-number-format';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { KeyRound, UserRound } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { ContentSaveOutline, FcCalendar } from '@/@core/components/icon/lucide';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { useEditTeacherForm } from '@/hooks/features/teacher/useEditTeacherForm';
import useImageCompression from '@/hooks/useImageCompression';
import JobTitleSelect from '@/views/apps/teacher/list/components/JobTitleSelect';
import TeacherAvatarField from '@/views/apps/teacher/list/components/TeacherAvatarField';
import { STATUS_OPTIONS } from '@/views/apps/teacher/list/constants';
import type { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';

interface DialogEditUserInfoProps {
  show: boolean;
  data: Teacher | null;
  onClose: () => void;
  onSubmitForm: (data: Teacher) => Promise<void> | void;
}

const MAX_BIRTH_DATE = new Date();

const SectionHeading = ({ icon, title }: { icon: ReactNode; title: string }) => (
  <Stack direction='row' spacing={1.25} sx={{ alignItems: 'center', color: 'text.primary' }}>
    <Box aria-hidden='true' sx={{ display: 'inline-flex', color: 'text.secondary', '& svg': { width: 16, height: 16 } }}>
      {icon}
    </Box>
    <Typography component='h3' variant='subtitle2' sx={{ fontWeight: 600 }}>
      {title}
    </Typography>
  </Stack>
);

const DialogEditUserInfo = ({ show, data, onClose, onSubmitForm }: DialogEditUserInfoProps) => {
  const { control, errors, isValid, isDirty, dirtyFields, isSubmitting, hasMaskedIdCard, handleSubmit, reset } =
    useEditTeacherForm(data);
  const [pendingAvatar, setPendingAvatar] = useState<string | null | undefined>(undefined);
  const { handleInputImageChange, isCompressing } = useImageCompression((compressed) => setPendingAvatar(compressed));
  const [firstName, lastName] = useWatch({ control, name: ['firstName', 'lastName'] });
  const isAvatarDirty = pendingAvatar !== undefined;
  const savedAvatar = data?.user?.account?.avatar ?? null;

  const handleClose = () => {
    setPendingAvatar(undefined);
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
      ...(dirtyFields.idCard ? { idCard: formData.idCard } : {}),
      birthDate: formData.birthDate,
      jobTitle: formData.jobTitle ?? '',
      status: formData.status,
      accountId: data?.accountId,
      teacherId: data?.teacherId,
      ...(isAvatarDirty ? { avatar: pendingAvatar } : {}),
    };
    setPendingAvatar(undefined);
    onSubmitForm(teacherData);
  });

  return (
    <Dialog
      fullWidth
      open={show}
      maxWidth='sm'
      onClose={ignoreBackdropClose(handleClose)}
      aria-labelledby='dialog-edit-user-info-title'
    >
      <form noValidate onSubmit={onSubmit}>
        <AppDialogTitle
          id='dialog-edit-user-info-title'
          title='แก้ไขข้อมูลครู/อาจารย์'
          onClose={handleClose}
          closeId='dialog-edit-user-info-close-button'
        />
        <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 4, pb: 5 }}>
          <Stack spacing={5}>
            <TeacherAvatarField
              savedAvatar={savedAvatar}
              pendingAvatar={pendingAvatar}
              displayName={`${firstName ?? ''} ${lastName ?? ''}`}
              isCompressing={isCompressing}
              disabled={isSubmitting}
              onFileChange={handleInputImageChange}
              onRemove={() => setPendingAvatar(null)}
            />

            <Stack spacing={3.5}>
              <SectionHeading icon={<KeyRound />} title='ข้อมูลบัญชีเข้าสู่ระบบ' />
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='firstName'
                    control={control}
                    render={({ field }) => (
                      <AppTextField
                        {...field}
                        id='firstName'
                        label='ชื่อ'
                        placeholder='เช่น สมชาย'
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
                        id='lastName'
                        label='นามสกุล'
                        placeholder='เช่น ใจดี'
                        required
                        error={Boolean(errors.lastName)}
                        helperText={errors.lastName?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='username'
                    control={control}
                    render={({ field }) => (
                      <AppTextField
                        {...field}
                        id='username'
                        label='ชื่อผู้ใช้งาน'
                        disabled
                        error={Boolean(errors.username)}
                        helperText={errors.username?.message || 'แก้ไขไม่ได้หลังสร้างแล้ว'}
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
                        id='status'
                        select
                        label='สถานะบัญชีใช้งาน'
                        required
                        error={Boolean(errors.status)}
                        helperText={errors.status?.message}
                      >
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
            </Stack>

            <Stack spacing={3.5} sx={{ borderTop: 1, borderColor: 'divider', pt: 4 }}>
              <SectionHeading icon={<UserRound />} title='ข้อมูลเพิ่มเติม' />
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='jobTitle'
                    control={control}
                    render={({ field }) => <JobTitleSelect value={field.value ?? ''} onChange={field.onChange} />}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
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
                          htmlInput: { placeholder: 'วัน/เดือน/ปี (พ.ศ.)' },
                          input: { endAdornment: <FcCalendar /> },
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={12}>
                  <Controller
                    name='idCard'
                    control={control}
                    render={({ field }) => (
                      <PatternFormat
                        {...field}
                        id='idCard'
                        label='เลขที่บัตรประจำตัวประชาชน'
                        placeholder='1 2345 67890 12 3'
                        format='# #### ##### ## #'
                        customInput={AppTextField}
                        error={Boolean(errors.idCard)}
                        helperText={
                          errors.idCard?.message ||
                          (hasMaskedIdCard ? 'มีเลขบัตรเดิมอยู่แล้ว เว้นว่างหากไม่ต้องการเปลี่ยน' : undefined)
                        }
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant='outlined' color='inherit' onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button
            startIcon={<ContentSaveOutline />}
            variant='contained'
            disableElevation
            type='submit'
            disabled={!isValid || (!isDirty && !isAvatarDirty) || isSubmitting || isCompressing}
          >
            บันทึกการเปลี่ยนแปลง
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default memo(DialogEditUserInfo);
