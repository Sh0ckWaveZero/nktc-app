'use client';

// ** React Imports
import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { isAxiosError } from 'axios';
import { useSearchParams } from 'next/navigation';
import { Alert, Card, Stack } from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import { clearClientSession } from '@/configs/session';
import { authClient } from '@/libs/better-auth/client';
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

interface PasswordFieldProps {
  name: keyof IFormInputs;
  id: string;
  toggleId: string;
  label: string;
  autoComplete: string;
  toggleAriaLabel: string;
  control: ReturnType<typeof useForm<IFormInputs>>['control'];
  errorMessage?: string;
  visible: boolean;
  onToggle: () => void;
}

const PasswordField = ({
  name,
  id,
  toggleId,
  label,
  autoComplete,
  toggleAriaLabel,
  control,
  errorMessage,
  visible,
  onToggle,
}: PasswordFieldProps) => (
  <Grid size={{ xs: 12, lg: 4 }}>
    <FormControl fullWidth size='small'>
      <Controller
        name={name}
        control={control}
        rules={{ required: true }}
        render={({ field: { value, onChange } }) => (
          <SettingsField id={id} label={label}>
            <OutlinedInput
              value={value}
              id={id}
              autoComplete={autoComplete}
              type={visible ? 'text' : 'password'}
              onChange={onChange}
              error={Boolean(errorMessage)}
              endAdornment={
                <InputAdornment position='end'>
                  <IconButton
                    id={toggleId}
                    edge='end'
                    aria-label={toggleAriaLabel}
                    onClick={onToggle}
                    onMouseDown={(event) => event.preventDefault()}
                  >
                    {visible ? <EyeOutline /> : <EyeOffOutline />}
                  </IconButton>
                </InputAdornment>
              }
            />
          </SettingsField>
        )}
      />
      {errorMessage && <FormHelperText sx={{ color: 'error.main' }}>{errorMessage}</FormHelperText>}
    </FormControl>
  </Grid>
);

const TabSecurity = () => {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const isForcePasswordChange =
    Boolean((user as { mustChangePassword?: boolean } | null)?.mustChangePassword) ||
    searchParams.get('forcePasswordChange') === '1';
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
  const [values, setValues] = useState<State>({
    showNewPassword: false,
    showCurrentPassword: false,
    showConfirmNewPassword: false,
  });

  const watchNewPassword = watch('newPassword', '');
  const watchConfirmNewPassword = watch('confirmNewPassword', '');

  const onSubmit: SubmitHandler<IFormInputs> = async (data: IFormInputs) => {
    if (watchNewPassword !== watchConfirmNewPassword) {
      setError('confirmNewPassword', { type: 'string', message: 'รหัสผ่านไม่ตรงกัน' });
      return;
    }
    if (data.newPassword === data.currentPassword) {
      setError('newPassword', { type: 'string', message: 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม' });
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
          toast.success('เปลี่ยนรหัสผ่านสำเร็จ กรุณาเข้าสู่ระบบใหม่ด้วยรหัสผ่านใหม่');
          reset();
          void authClient
            .signOut()
            .catch(() => undefined)
            .finally(() => {
              clearClientSession();
              window.location.href = '/login?passwordChanged=1';
            });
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
        {isForcePasswordChange && (
          <Alert id='force-password-change-alert' severity='warning'>
            กรุณาเปลี่ยนรหัสผ่านก่อนเริ่มใช้งานระบบ (บังคับเมื่อเข้าใช้งานครั้งแรกหรือหลังผู้ดูแลระบบรีเซ็ตรหัสผ่าน)
            เมื่อเปลี่ยนสำเร็จระบบจะให้เข้าสู่ระบบใหม่ด้วยรหัสผ่านใหม่
          </Alert>
        )}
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
              <PasswordField
                name='currentPassword'
                id='account-settings-current-password'
                toggleId='account-settings-toggle-current-password'
                label='รหัสผ่านปัจจุบัน'
                autoComplete='current-password'
                toggleAriaLabel='สลับการแสดงรหัสผ่านปัจจุบัน'
                control={control}
                errorMessage={errors.currentPassword?.message}
                visible={values.showCurrentPassword}
                onToggle={() => setValues((prev) => ({ ...prev, showCurrentPassword: !prev.showCurrentPassword }))}
              />
              <PasswordField
                name='newPassword'
                id='account-settings-new-password'
                toggleId='account-settings-toggle-new-password'
                label='รหัสผ่านใหม่'
                autoComplete='new-password'
                toggleAriaLabel='สลับการแสดงรหัสผ่านใหม่'
                control={control}
                errorMessage={errors.newPassword?.message}
                visible={values.showNewPassword}
                onToggle={() => setValues((prev) => ({ ...prev, showNewPassword: !prev.showNewPassword }))}
              />
              <PasswordField
                name='confirmNewPassword'
                id='account-settings-confirm-new-password'
                toggleId='account-settings-toggle-confirm-new-password'
                label='ยืนยันรหัสผ่านใหม่'
                autoComplete='new-password'
                toggleAriaLabel='สลับการแสดงยืนยันรหัสผ่านใหม่'
                control={control}
                errorMessage={errors.confirmNewPassword?.message}
                visible={values.showConfirmNewPassword}
                onToggle={() =>
                  setValues((prev) => ({ ...prev, showConfirmNewPassword: !prev.showConfirmNewPassword }))
                }
              />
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
