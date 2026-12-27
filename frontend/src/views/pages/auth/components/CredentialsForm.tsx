import type { FormEventHandler, MouseEvent, RefObject } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import TextField from '@mui/material/TextField';
import EyeOffOutline from 'mdi-material-ui/EyeOffOutline';
import EyeOutline from 'mdi-material-ui/EyeOutline';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';

import type { LoginFormData } from '../utils/loginSchema';

interface UsernameFieldProps {
  control: Control<LoginFormData>;
  errors: FieldErrors<LoginFormData>;
  inputRef: RefObject<HTMLInputElement | null>;
  shouldAutoFocus: boolean;
}

const UsernameField = ({ control, errors, inputRef, shouldAutoFocus }: UsernameFieldProps) => (
  <Controller
    name='username'
    control={control}
    render={({ field }) => (
      <TextField
        {...field}
        inputRef={inputRef}
        id='login-username'
        name='username'
        autoFocus={shouldAutoFocus}
        fullWidth
        label='ชื่อผู้ใช้งาน'
        autoComplete='username webauthn'
        spellCheck={false}
        sx={{
          mb: { xs: 1.5, sm: 2.5, md: 3, lg: 3.5 },
          '& .MuiInputBase-root': {
            fontSize: { xs: '0.875rem', sm: '0.9375rem', md: '1rem' },
          },
          '& .MuiInputLabel-root': {
            fontSize: { xs: '0.875rem', sm: '0.9375rem', md: '1rem' },
          },
        }}
        error={Boolean(errors.username)}
        helperText={errors.username?.message}
        slotProps={{
          htmlInput: {
            'aria-describedby': errors.username ? 'login-username-error' : undefined,
            'aria-invalid': errors.username ? true : undefined,
          },
          formHelperText: {
            id: 'login-username-error',
            role: 'alert',
            sx: {
              fontSize: { xs: '0.75rem', sm: '0.8125rem' },
            },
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
    render={({ field }) => (
      <FormControl
        id='login-password-form-control'
        fullWidth
        sx={{
          mb: { xs: 1.5, sm: 2.5, md: 3, lg: 3.5 },
          '& .MuiInputBase-root': {
            fontSize: { xs: '0.875rem', sm: '0.9375rem', md: '1rem' },
          },
          '& .MuiInputLabel-root': {
            fontSize: { xs: '0.875rem', sm: '0.9375rem', md: '1rem' },
          },
        }}
        error={Boolean(errors.password)}
      >
        <InputLabel id='login-password-label' htmlFor='login-password'>
          รหัสผ่าน
        </InputLabel>
        <OutlinedInput
          {...field}
          id='login-password'
          name='password'
          label='รหัสผ่าน'
          type={showPassword ? 'text' : 'password'}
          autoComplete='current-password'
          aria-describedby={errors.password ? 'login-password-error' : undefined}
          aria-invalid={errors.password ? true : undefined}
          slotProps={{
            input: {
              spellCheck: false,
            },
          }}
          endAdornment={
            <InputAdornment position='end'>
              <IconButton
                id='login-password-toggle'
                edge='end'
                onClick={onTogglePassword}
                onMouseDown={onMouseDownPassword}
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                size='small'
                sx={{
                  '& svg': {
                    fontSize: { xs: '1.125rem', sm: '1.25rem' },
                  },
                }}
              >
                {showPassword ? <EyeOutline aria-hidden='true' /> : <EyeOffOutline aria-hidden='true' />}
              </IconButton>
            </InputAdornment>
          }
        />
        {errors.password ? (
          <FormHelperText
            id='login-password-error'
            role='alert'
            sx={{
              fontSize: { xs: '0.75rem', sm: '0.8125rem' },
            }}
          >
            {errors.password.message}
          </FormHelperText>
        ) : null}
      </FormControl>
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
      height: { xs: '44px', sm: '48px', md: '52px' },
      fontSize: { xs: '0.9375rem', sm: '1rem', md: '1.0625rem' },
      fontWeight: 600,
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
  usernameRef: RefObject<HTMLInputElement | null>;
  shouldAutoFocus: boolean;
  showPassword: boolean;
  isLoading: boolean;
  isPasskeySupported: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onTogglePassword: () => void;
  onMouseDownPassword: (event: MouseEvent<HTMLButtonElement>) => void;
  onPasskeyLogin: () => void;
}

const CredentialsForm = ({
  control,
  errors,
  usernameRef,
  shouldAutoFocus,
  showPassword,
  isLoading,
  isPasskeySupported,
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
    <UsernameField control={control} errors={errors} inputRef={usernameRef} shouldAutoFocus={shouldAutoFocus} />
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
          disabled={isLoading}
          onClick={onPasskeyLogin}
          sx={{ minHeight: { xs: 44, sm: 48 }, textTransform: 'none' }}
        >
          เข้าสู่ระบบด้วย Passkey
        </Button>
      </>
    ) : null}
  </Box>
);

export default CredentialsForm;
