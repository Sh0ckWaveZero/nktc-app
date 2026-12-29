'use client';

// ** React Imports
import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { isAxiosError } from 'axios';
import { Card, Stack } from '@mui/material';
import SecurityOverview from './components/security-overview';
import { useAuthenticationMethods } from './hooks/useAuthenticationMethods';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import SettingsField from './components/settings-field';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import PasswordStrengthBar from 'react-password-strength-bar';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { FormHelperText } from '@mui/material';
import { toast } from 'react-toastify';
import { useChangePassword } from '@/hooks/queries/useUser';
import PasskeySection from '@/views/pages/account-settings/components/PasskeySection';
import AuthenticationMethods from './AuthenticationMethods';
import { EyeOutline, EyeOffOutline } from '@/@core/components/icon/lucide';

interface State {
  showNewPassword: boolean;
  showCurrentPassword: boolean;
  showConfirmNewPassword: boolean;
}

interface IFormInputs {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

const schema = z.object({
  currentPassword: z.string().min(1, 'กรุณากรอกรหัสผ่านปัจจุบัน'),
  newPassword: z.string().min(1, 'กรุณากรอกรหัสผ่านใหม่').min(8, 'รหัสผ่านใหม่ต้องมีความยาว 8 ตัวอักษร'),
  confirmNewPassword: z.string().min(1, 'กรุณายืนยันรหัสผ่านใหม่').min(8, 'ยืนยันรหัสผ่านต้องมีความยาว 8 ตัวอักษร'),
}) satisfies z.ZodType<IFormInputs>;

const SCORE_WORDS = ['สั้นเกินไป', 'ง่าย', 'พอใช้ได้', 'ดี', 'ยอดเยี่ยม'];

const TabSecurity = () => {
  const methods = useAuthenticationMethods();
  const {
    formState: { errors, isDirty, isValid },
    handleSubmit,
    watch,
    control,
    setError,
    reset,
  } = useForm<IFormInputs>({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
    mode: 'onChange',
    resolver: zodResolver(schema),
  });

  const { mutate: changePassword, isPending } = useChangePassword();

  // ** States
  const [values, setValues] = useState<State>({
    showNewPassword: false,
    showCurrentPassword: false,
    showConfirmNewPassword: false,
  });

  const watchNewPassword = watch('newPassword', '');
  const watchConfirmNewPassword = watch('confirmNewPassword', '');

  const handleClickShowCurrentPassword = () => {
    setValues({ ...values, showCurrentPassword: !values.showCurrentPassword });
  };

  const handleClickShowNewPassword = () => {
    setValues({ ...values, showNewPassword: !values.showNewPassword });
  };

  const handleClickShowConfirmNewPassword = () => {
    setValues({
      ...values,
      showConfirmNewPassword: !values.showConfirmNewPassword,
    });
  };

  const onSubmit: SubmitHandler<IFormInputs> = async (data: IFormInputs) => {
    if (watchNewPassword !== watchConfirmNewPassword) {
      setError('confirmNewPassword', { type: 'string', message: 'รหัสผ่านไม่ตรงกัน' });
      return;
    }

    changePassword(
      {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.confirmNewPassword,
      },
      {
        onSuccess: () => {
          toast.success('เปลี่ยนรหัสผ่านสำเร็จ');
          reset();
        },
        onError: (error: unknown) => {
          toast.error(
            (isAxiosError<{ message?: string }>(error) && error.response?.data?.message) ||
              'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน',
          );
        },
      },
    );
  };

  return (
    <Stack
      spacing={3.5}
      sx={[
        {
          '& .MuiIconButton-root svg': { width: 17, height: 17 },
          '& .MuiCardContent-root:last-child': { pb: 5 },
          '& > .MuiCard-root': {
            border: 1,
            borderColor: 'var(--settings-divider)',
            boxShadow: 'none',
            borderRadius: 'var(--settings-surface-radius)',
          },
          '& h2:has(> svg)': { display: 'flex', alignItems: 'center', gap: 3, fontWeight: 600, fontSize: '1rem' },
          '& h2 > svg': {
            p: 1.5,
            width: 34,
            height: 34,

            bgcolor: 'var(--settings-accent)',
            color: 'primary.main',
            borderRadius: 1,
          },
        },
      ]}
    >
      <SecurityOverview methods={methods}>
        <Card component='form' onSubmit={handleSubmit(onSubmit)}>
          <CardContent sx={{ pb: 0 }}>
            <Typography variant='h6' component='h2'>
              <KeyRound />
              เปลี่ยนรหัสผ่าน
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: -0.5, ml: 11.5, mb: 5 }}>
              ใช้รหัสผ่านอย่างน้อย 8 ตัวอักษรที่ไม่ซ้ำกับบัญชีอื่น
            </Typography>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, lg: 4 }}>
                <FormControl fullWidth size='small'>
                  <Controller
                    name='currentPassword'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <SettingsField id='account-settings-current-password' label='รหัสผ่านปัจจุบัน'>
                        <OutlinedInput
                          value={value}
                          autoComplete='current-password'
                          id='account-settings-current-password'
                          type={values.showCurrentPassword ? 'text' : 'password'}
                          onChange={onChange}
                          error={Boolean(errors.currentPassword)}
                          endAdornment={
                            <InputAdornment position='end'>
                              <IconButton
                                id='account-settings-toggle-current-password'
                                edge='end'
                                aria-label='สลับการแสดงรหัสผ่านปัจจุบัน'
                                onClick={handleClickShowCurrentPassword}
                                onMouseDown={(event) => event.preventDefault()}
                              >
                                {values.showCurrentPassword ? <EyeOutline /> : <EyeOffOutline />}
                              </IconButton>
                            </InputAdornment>
                          }
                        />
                      </SettingsField>
                    )}
                  />
                  {errors.currentPassword && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.currentPassword.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, lg: 4 }}>
                <FormControl fullWidth size='small'>
                  <Controller
                    name='newPassword'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <SettingsField id='account-settings-new-password' label='รหัสผ่านใหม่'>
                        <OutlinedInput
                          value={value}
                          id='account-settings-new-password'
                          autoComplete='new-password'
                          type={values.showNewPassword ? 'text' : 'password'}
                          onChange={onChange}
                          error={Boolean(errors.newPassword)}
                          endAdornment={
                            <InputAdornment position='end'>
                              <IconButton
                                id='account-settings-toggle-new-password'
                                edge='end'
                                aria-label='สลับการแสดงรหัสผ่านใหม่'
                                onClick={handleClickShowNewPassword}
                                onMouseDown={(event) => event.preventDefault()}
                              >
                                {values.showNewPassword ? <EyeOutline /> : <EyeOffOutline />}
                              </IconButton>
                            </InputAdornment>
                          }
                        />
                      </SettingsField>
                    )}
                  />
                  {errors.newPassword && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.newPassword.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, lg: 4 }}>
                <FormControl fullWidth size='small'>
                  <Controller
                    name='confirmNewPassword'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <SettingsField id='account-settings-confirm-new-password' label='ยืนยันรหัสผ่านใหม่'>
                        <OutlinedInput
                          value={value}
                          id='account-settings-confirm-new-password'
                          autoComplete='new-password'
                          type={values.showConfirmNewPassword ? 'text' : 'password'}
                          onChange={onChange}
                          error={Boolean(errors.confirmNewPassword)}
                          endAdornment={
                            <InputAdornment position='end'>
                              <IconButton
                                id='account-settings-toggle-confirm-new-password'
                                edge='end'
                                aria-label='สลับการแสดงยืนยันรหัสผ่านใหม่'
                                onClick={handleClickShowConfirmNewPassword}
                                onMouseDown={(event) => event.preventDefault()}
                              >
                                {values.showConfirmNewPassword ? <EyeOutline /> : <EyeOffOutline />}
                              </IconButton>
                            </InputAdornment>
                          }
                        />
                      </SettingsField>
                    )}
                  />
                  {errors.confirmNewPassword && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.confirmNewPassword.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
            </Grid>
            <Box
              sx={{
                my: 4,
                '& > div': { display: 'flex', alignItems: 'center', gap: 3 },
                '& > div > div': { flex: 1 },
                '& > div > div > div': { height: '6px !important', borderRadius: 3, overflow: 'hidden' },
              }}
              aria-label='ความแข็งแรงของรหัสผ่าน'
            >
              <PasswordStrengthBar
                scoreWordStyle={{ margin: 0, fontSize: 12 }}
                minLength={8}
                scoreWords={SCORE_WORDS}
                shortScoreWord={watchNewPassword ? SCORE_WORDS[0] : 'ความแข็งแรง'}
                password={watchNewPassword}
              />
            </Box>
          </CardContent>
          <Box
            sx={{
              px: 5,
              py: 3,
              bgcolor: 'action.hover',
              borderTop: 1,
              borderColor: 'var(--settings-divider)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
              <Button
                id='change-password-submit'
                variant='contained'
                sx={{ order: 1 }}
                type='submit'
                disabled={isPending || !isValid || !isDirty}
              >
                {isPending ? 'กำลังบันทึก...' : 'เปลี่ยนรหัสผ่าน'}
              </Button>
              <Button
                id='change-password-reset'
                sx={{ display: isDirty ? 'inline-flex' : 'none' }}
                type='reset'
                color='secondary'
                onClick={() => {
                  setValues({
                    showCurrentPassword: false,
                    showNewPassword: false,
                    showConfirmNewPassword: false,
                  });
                  reset();
                }}
              >
                ล้างข้อมูล
              </Button>
            </Box>
          </Box>
        </Card>
        <AuthenticationMethods methods={methods} />
      </SecurityOverview>
      {methods.session && (
        <Card>
          <CardContent>
            <PasskeySection methods={methods} />
          </CardContent>
        </Card>
      )}
    </Stack>
  );
};

export default TabSecurity;
