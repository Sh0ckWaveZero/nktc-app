import type { FormEventHandler, MouseEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Typography from '@mui/material/Typography';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import type { LoginFormData } from '../utils/loginSchema';
import { AppTextField } from '@/@core/components/form';
import { EyeOffOutline, EyeOutline, Fingerprint } from '@/@core/components/icon/lucide';

interface UsernameFieldProps {
  control: Control<LoginFormData>;
  errors: FieldErrors<LoginFormData>;
  shouldAutoFocus: boolean;
}

const UsernameField = ({ control, errors, shouldAutoFocus }: UsernameFieldProps) => (
  <Controller
    name='username'
    control={control}
    render={({ field: { ref, ...field } }) => (
      <AppTextField
        {...field}
        inputRef={ref}
        id='login-username'
        name='username'
        autoFocus={shouldAutoFocus}
        required
        label='ชื่อผู้ใช้งาน'
        autoComplete='username webauthn'
        spellCheck={false}
        sx={{
          mb: { xs: 1.5, sm: 2.5, md: 3, lg: 3.5 },
        }}
        error={Boolean(errors.username)}
        helperText={errors.username?.message}
        slotProps={{
          htmlInput: {
            autoCapitalize: 'none',
            autoCorrect: 'off',
            enterKeyHint: 'next',
            spellCheck: false,
            'aria-describedby': errors.username ? 'login-welcome-title login-username-error' : 'login-welcome-title',
            'aria-invalid': errors.username ? true : undefined,
          },
          formHelperText: {
            id: 'login-username-error',
            role: 'alert',
          },
        }}
      />
    )}
  />
);

interface PasswordFieldProps {
  control: Control<LoginFormData>;
  errors: FieldErrors<LoginFormData>;
  showPassword: boolean;
  onTogglePassword: () => void;
  onMouseDownPassword: (event: MouseEvent<HTMLButtonElement>) => void;
}

const PasswordField = ({
  control,
  errors,
  showPassword,
  onTogglePassword,
  onMouseDownPassword,
}: PasswordFieldProps) => (
  <Controller
    name='password'
    control={control}
    render={({ field: { ref, ...field } }) => (
      <AppTextField
        {...field}
        inputRef={ref}
        id='login-password'
        name='password'
        required
        label='รหัสผ่าน'
        type={showPassword ? 'text' : 'password'}
        autoComplete='current-password'
        error={Boolean(errors.password)}
        helperText={errors.password?.message}
        sx={{
          mb: { xs: 1.5, sm: 2.5, md: 3, lg: 3.5 },
        }}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position='end'>
                <IconButton
                  id='login-password-toggle'
                  edge='end'
                  onClick={onTogglePassword}
                  onMouseDown={onMouseDownPassword}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  size='small'
                  sx={{ '& svg': { fontSize: 20 } }}
                >
                  {showPassword ? <EyeOutline aria-hidden='true' /> : <EyeOffOutline aria-hidden='true' />}
                </IconButton>
              </InputAdornment>
            ),
          },
          htmlInput: {
            enterKeyHint: 'done',
            spellCheck: false,
            'aria-describedby': errors.password ? 'login-password-error' : undefined,
            'aria-invalid': errors.password ? true : undefined,
          },
          formHelperText: {
            id: 'login-password-error',
            role: 'alert',
            sx: { mt: 0.5 },
          },
        }}
      />
    )}
  />
);

interface SubmitButtonProps {
  isLoading: boolean;
}

const SubmitButton = ({ isLoading }: SubmitButtonProps) => (
  <Button
    id='login-submit-button'
    fullWidth
    size='large'
    variant='contained'
    type='submit'
    disabled={isLoading}
    aria-busy={isLoading}
    sx={{
      marginTop: { xs: 0.5, sm: 0 },
      minHeight: 44,
      textTransform: 'none',
      flexShrink: 0,
      touchAction: 'manipulation',
      gap: 1,
    }}
  >
    {isLoading ? (
      <>
        <CircularProgress size={20} color='inherit' aria-hidden='true' />
        กำลังเข้าสู่ระบบ&#x2026;
      </>
    ) : (
      'เข้าสู่ระบบ'
    )}
  </Button>
);

interface CredentialsFormProps {
  control: Control<LoginFormData>;
  errors: FieldErrors<LoginFormData>;
  loginError?: string;
  shouldAutoFocus: boolean;
  showPassword: boolean;
  isLoading: boolean;
  isPasskeySupported: boolean;
  passkeyMismatchRpId?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onTogglePassword: () => void;
  onMouseDownPassword: (event: MouseEvent<HTMLButtonElement>) => void;
  onPasskeyLogin: () => void;
}

const CredentialsForm = ({
  control,
  errors,
  loginError,
  shouldAutoFocus,
  showPassword,
  isLoading,
  isPasskeySupported,
  passkeyMismatchRpId,
  onSubmit,
  onTogglePassword,
  onMouseDownPassword,
  onPasskeyLogin,
}: CredentialsFormProps) => (
  <Box
    component='form'
    id='login-form'
    noValidate
    onSubmit={onSubmit}
    sx={{
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    {loginError ? (
      <Alert id='login-error-alert' severity='error' sx={{ mb: { xs: 2, sm: 3 } }}>
        {loginError}
      </Alert>
    ) : null}
    <UsernameField control={control} errors={errors} shouldAutoFocus={shouldAutoFocus} />
    <PasswordField
      control={control}
      errors={errors}
      showPassword={showPassword}
      onTogglePassword={onTogglePassword}
      onMouseDownPassword={onMouseDownPassword}
    />
    <SubmitButton isLoading={isLoading} />
    {isPasskeySupported ? (
      <>
        <Divider sx={{ my: 2.5 }}>หรือ</Divider>
        <Button
          id='login-passkey-button'
          fullWidth
          size='large'
          type='button'
          variant='outlined'
          disabled={isLoading || Boolean(passkeyMismatchRpId)}
          onClick={onPasskeyLogin}
          startIcon={<Fingerprint aria-hidden='true' />}
          sx={{ minHeight: 44, textTransform: 'none' }}
        >
          เข้าสู่ระบบด้วย Passkey
        </Button>
        {passkeyMismatchRpId ? (
          <Typography variant='caption' color='warning.main' sx={{ mt: 1, textAlign: 'center' }}>
            Passkey รองรับเฉพาะโดเมน {passkeyMismatchRpId}
          </Typography>
        ) : null}
      </>
    ) : null}
    <Typography
      id='login-forgot-password-help'
      variant='body2'
      sx={{ mt: 3, color: 'text.secondary', textAlign: 'center', textWrap: 'balance' }}
    >
      ลืมรหัสผ่าน? ติดต่อครูที่ปรึกษาหรือผู้ดูแลระบบ
    </Typography>
  </Box>
);

export default CredentialsForm;
