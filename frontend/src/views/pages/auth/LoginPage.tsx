'use client';

// ** React Imports
import { useState, type MouseEvent, useCallback, useEffect, useRef, useSyncExternalStore } from 'react';

// ** MUI Components
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import useMediaQuery from '@mui/material/useMediaQuery';
import { styled, useTheme } from '@mui/material/styles';
import MuiCard, { type CardProps } from '@mui/material/Card';

// ** Form & Validation
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

// ** Next Imports
import { useSearchParams } from 'next/navigation';

// ** Hooks & Utils
import httpClient from '@/@core/utils/http';
import { useSettings } from '@/@core/hooks/useSettings';
import ModeToggler from '@/@core/layouts/components/shared-components/ModeToggler';
import { authConfig } from '@/configs/auth';
import OtpInput from '@/@core/components/otp-input/otp-input';
import { authClient } from '@/libs/better-auth/client';
import { exchangeBetterAuthSession } from '@/libs/better-auth/exchange-session';
import { toast } from 'react-toastify';

// ** Components
import CredentialsForm from './components/CredentialsForm';
import LoginGlobalStyles from './components/LoginGlobalStyles';
import { VALIDATION_SCHEMA, type LoginFormData } from './utils/loginSchema';

// ** Constants
const DEFAULT_VALUES: LoginFormData = {
  username: '',
  password: '',
};

const LOGO_CONFIG = {
  src: '/images/pages/nktc-student-light.png',
  alt: 'NKTC Logo',
  size: { xs: 100, sm: 120, md: 140, lg: 160 },
} as const;

const TOAST_MESSAGES = {
  loading: 'กำลังเข้าสู่ระบบ\u2026',
  success: 'เข้าสู่ระบบสำเร็จ',
  error: 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบชื่อผู้ใช้และรหัสผ่าน',
  mfaError: 'รหัสยืนยันไม่ถูกต้องหรือหมดอายุ',
  passkeyError: 'ไม่สามารถเข้าสู่ระบบด้วย Passkey ได้',
} as const;

const TOAST_OPTIONS = {
  position: 'top-right' as const,
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
} as const;

const emptySubscribe = () => () => {};
const getPasskeySupport = (): boolean => window.isSecureContext && 'PublicKeyCredential' in window;

// ** Styled Components
const Card = styled(MuiCard)<CardProps>(({ theme }) => ({
  width: '100%',
  maxWidth: '100%',
  boxSizing: 'border-box',
  [theme.breakpoints.up('xs')]: {
    width: '100%',
    maxWidth: '100%',
    height: '100dvh',
    minHeight: '100dvh',
    boxShadow: 'none',
    borderRadius: 0,
    display: 'flex',
    flexDirection: 'column',
    margin: 0,
  },
  [theme.breakpoints.up('sm')]: {
    width: '90%',
    maxWidth: '28rem',
    minHeight: 'auto',
    height: 'auto',
    boxShadow: theme.shadows[1],
    borderRadius: theme.shape.borderRadius,
  },
  [theme.breakpoints.up('md')]: {
    width: '28rem',
    maxWidth: '28rem',
  },
  [theme.breakpoints.up('lg')]: {
    width: '32rem',
    maxWidth: '32rem',
  },
}));

// ** Sub Components (hoisted static JSX — rendering-hoist-jsx)
const Logo = () => (
  <Box
    id='login-logo-container'
    sx={{
      mb: { xs: 2, sm: 3, md: 4 },
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: '100%',
    }}
  >
    <Box
      id='login-logo'
      component='img'
      src={LOGO_CONFIG.src}
      alt={LOGO_CONFIG.alt}
      sx={{
        width: LOGO_CONFIG.size,
        height: LOGO_CONFIG.size,
        objectFit: 'contain',
        maxWidth: '100%',
        display: 'block',
      }}
    />
  </Box>
);

const WelcomeText = () => (
  <Box
    id='login-welcome-text-container'
    sx={{
      mb: { xs: 2, sm: 3, md: 4 },
      textAlign: 'center',
      flexShrink: 0,
      width: '100%',
    }}
  >
    <Typography
      id='login-welcome-title'
      variant='h6'
      component='h1'
      sx={{
        fontWeight: 600,
        color: 'text.primary',
        fontSize: { xs: '0.9375rem', sm: '1.0625rem', md: '1.1875rem', lg: '1.3125rem' },
        lineHeight: { xs: 1.4, sm: 1.5 },
        textWrap: 'balance',
      }}
    >
      ระบบช่วยเหลือผู้เรียน
    </Typography>
  </Box>
);

interface MfaFormProps {
  code: string;
  isBackupCode: boolean;
  isLoading: boolean;
  error?: string;
  trustDevice: boolean;
  onBack: () => void;
  onCodeChange: (value: string) => void;
  onAutoSubmit: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onToggleBackupCode: () => void;
  onTrustDeviceChange: (value: boolean) => void;
}

const MfaForm = ({
  code,
  isBackupCode,
  isLoading,
  error,
  trustDevice,
  onBack,
  onCodeChange,
  onAutoSubmit,
  onSubmit,
  onToggleBackupCode,
  onTrustDeviceChange,
}: MfaFormProps) => (
  <Box
    component={isBackupCode ? 'form' : 'div'}
    id='login-mfa-form'
    onSubmit={isBackupCode ? onSubmit : undefined}
    sx={{ width: '100%' }}
  >
    <Typography variant='h6' component='h2' sx={{ mb: 1, textAlign: 'center' }}>
      ยืนยันตัวตนสองขั้นตอน
    </Typography>
    <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
      {isBackupCode ? 'กรอกรหัสสำรองหนึ่งรหัส' : 'กรอกรหัส 6 หลักจากแอปยืนยันตัวตน'}
    </Typography>
    {isBackupCode ? (
      <TextField
        id='login-mfa-code'
        autoFocus
        fullWidth
        required
        label='รหัสสำรอง'
        value={code}
        onChange={(event) => onCodeChange(event.target.value)}
        autoComplete='one-time-code'
        error={Boolean(error)}
        helperText={error}
        slotProps={{
          htmlInput: {
            inputMode: 'text',
            maxLength: 64,
          },
        }}
        sx={{ mb: 1.5 }}
      />
    ) : (
      <Box sx={{ mb: 1.5, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <OtpInput
          id='login-mfa-code'
          value={code}
          onChange={(value) => {
            onCodeChange(value);
            if (value.length === 6 && !isLoading) onAutoSubmit(value);
          }}
          label=''
          helperText={error || (isLoading ? 'กำลังตรวจสอบรหัสยืนยัน…' : '')}
          error={Boolean(error)}
          disabled={isLoading}
          autoFocus
        />
      </Box>
    )}
    <FormControlLabel
      control={
        <Checkbox
          id='login-mfa-trust-device'
          checked={trustDevice}
          onChange={(event) => onTrustDeviceChange(event.target.checked)}
          slotProps={{ input: { 'aria-label': 'เชื่อถืออุปกรณ์นี้ 30 วัน' } }}
        />
      }
      label='เชื่อถืออุปกรณ์นี้ 30 วัน'
      sx={{ mb: 1 }}
    />
    {isBackupCode ? (
      <Button
        id='login-mfa-submit'
        fullWidth
        size='large'
        type='submit'
        variant='contained'
        disabled={isLoading || !code.trim()}
        sx={{ minHeight: 48, mb: 1.5 }}
      >
        {isLoading ? <CircularProgress size={20} color='inherit' aria-label='กำลังตรวจสอบ' /> : 'ยืนยันและเข้าสู่ระบบ'}
      </Button>
    ) : null}
    <Button id='login-mfa-toggle-backup' fullWidth type='button' onClick={onToggleBackupCode} disabled={isLoading}>
      {isBackupCode ? 'ใช้รหัสจากแอปยืนยันตัวตน' : 'ใช้รหัสสำรอง'}
    </Button>
    <Button id='login-mfa-back' fullWidth type='button' color='secondary' onClick={onBack} disabled={isLoading}>
      กลับไปหน้าเข้าสู่ระบบ
    </Button>
  </Box>
);

// ** Main Component
const LoginPage = () => {
  // ** State
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isBackupCode, setIsBackupCode] = useState(false);
  const [isMfaStep, setIsMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState<string>();
  const [trustDevice, setTrustDevice] = useState(false);

  // ** Refs
  const usernameRef = useRef<HTMLInputElement>(null);

  // ** Hooks
  const searchParams = useSearchParams();
  const theme = useTheme();
  const { settings, saveSettings } = useSettings();
  const isPasskeySupported = useSyncExternalStore(emptySubscribe, getPasskeySupport, () => false);

  // autoFocus only on desktop — avoids keyboard pop-up on mobile
  const isDesktop = useMediaQuery(theme.breakpoints.up('sm'));

  // ** Form
  const {
    control,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<LoginFormData>({
    defaultValues: DEFAULT_VALUES,
    mode: 'onBlur',
    resolver: zodResolver(VALIDATION_SCHEMA),
  });

  // Focus first error field on validation failure
  useEffect(() => {
    const firstErrorField = Object.keys(errors)[0] as keyof LoginFormData | undefined;
    if (firstErrorField) {
      setFocus(firstErrorField);
    }
  }, [errors, setFocus]);

  // ** Handlers
  const handleTogglePassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleMouseDownPassword = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  }, []);

  const completeLogin = useCallback(async () => {
    await exchangeBetterAuthSession();
    const returnUrl = searchParams.get('returnUrl');
    const isSafeUrl = returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') && returnUrl !== '/';
    window.location.href = isSafeUrl ? returnUrl : '/home';
  }, [searchParams]);

  const onSubmit = useCallback(
    async (data: LoginFormData) => {
      const toastId = toast.loading(TOAST_MESSAGES.loading, TOAST_OPTIONS);
      setIsAuthenticating(true);
      try {
        await httpClient.post(authConfig.prepareBetterAuthEndpoint as string, data);
        const result = await authClient.signIn.username({
          username: data.username,
          password: data.password,
        });

        if (result.error) {
          throw new Error(result.error.message || 'Better Auth sign-in failed');
        }

        const authData = result.data as { twoFactorRedirect?: boolean } | null;
        if (authData?.twoFactorRedirect) {
          toast.dismiss(toastId);
          setMfaCode('');
          setMfaError(undefined);
          setIsMfaStep(true);
          return;
        }

        await completeLogin();
        toast.dismiss(toastId);
      } catch {
        toast.update(toastId, {
          render: TOAST_MESSAGES.error,
          type: 'error',
          isLoading: false,
          autoClose: TOAST_OPTIONS.autoClose,
        });
      } finally {
        setIsAuthenticating(false);
      }
    },
    [completeLogin],
  );

  const handleMfaSubmit = useCallback(
    async (code = mfaCode) => {
      if (!code.trim() || isAuthenticating) return;

      setIsAuthenticating(true);
      setMfaError(undefined);
      try {
        const result = isBackupCode
          ? await authClient.twoFactor.verifyBackupCode({ code: code.trim(), trustDevice })
          : await authClient.twoFactor.verifyTotp({ code: code.trim(), trustDevice });

        if (result.error) {
          throw new Error(result.error.message || 'MFA verification failed');
        }

        if (!result.data) {
          throw new Error('MFA verification did not return an authenticated session');
        }

        await completeLogin();
      } catch {
        setMfaError(TOAST_MESSAGES.mfaError);
      } finally {
        setIsAuthenticating(false);
      }
    },
    [completeLogin, isAuthenticating, isBackupCode, mfaCode, trustDevice],
  );

  const handlePasskeyLogin = useCallback(async () => {
    setIsAuthenticating(true);
    try {
      const result = await authClient.signIn.passkey();
      if (result.error) {
        if ('code' in result.error && result.error.code === 'AUTH_CANCELLED') return;
        throw new Error(result.error.message || 'Passkey sign-in failed');
      }
      await completeLogin();
    } catch {
      toast.error(TOAST_MESSAGES.passkeyError, TOAST_OPTIONS);
    } finally {
      setIsAuthenticating(false);
    }
  }, [completeLogin]);

  const handleBackToCredentials = useCallback(async () => {
    await authClient.signOut();
    setIsMfaStep(false);
    setIsBackupCode(false);
    setMfaCode('');
    setMfaError(undefined);
  }, []);

  return (
    <>
      <LoginGlobalStyles />
      <Box
        id='login-page-container'
        className='content-center'
        sx={{
          minHeight: { xs: '100dvh', sm: 'auto' },
          height: { xs: '100dvh', sm: 'auto' },
          overflow: { xs: 'auto', sm: 'visible' },
          overscrollBehavior: 'contain',
          boxSizing: 'border-box',
          width: '100%',
          margin: 0,
        }}
      >
        <Box
          id='login-theme-toggle'
          sx={{
            position: 'fixed',
            top: { xs: 'max(12px, env(safe-area-inset-top))', sm: 20 },
            right: { xs: 'max(12px, env(safe-area-inset-right))', sm: 24 },
            zIndex: 1300,
            border: 1,
            borderColor: 'divider',
            borderRadius: '50%',
            bgcolor: 'background.paper',
          }}
        >
          <ModeToggler settings={settings} saveSettings={saveSettings} />
        </Box>
        <Card id='login-card' sx={{ zIndex: { xs: 0, sm: 1 } }}>
          <CardContent
            id='login-card-content'
            sx={{
              padding: {
                xs: `env(safe-area-inset-top, 16px) max(env(safe-area-inset-right, 0px), 20px) max(env(safe-area-inset-bottom, 0px), 24px) max(env(safe-area-inset-left, 0px), 20px) !important`,
                sm: (theme) => `${theme.spacing(5, 4, 5)} !important`,
                md: (theme) => `${theme.spacing(6, 5, 6)} !important`,
                lg: (theme) => `${theme.spacing(7, 6, 7)} !important`,
              },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              flex: 1,
              height: { xs: '100dvh', sm: 'auto' },
              minHeight: { xs: '100dvh', sm: 'auto' },
              overflow: { xs: 'auto', sm: 'visible' },
              boxSizing: 'border-box',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <Box
              sx={{
                width: '100%',
                maxWidth: { xs: '100%', sm: '100%' },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Logo />
              {!isMfaStep ? <WelcomeText /> : null}

              {isMfaStep ? (
                <MfaForm
                  code={mfaCode}
                  isBackupCode={isBackupCode}
                  isLoading={isAuthenticating}
                  error={mfaError}
                  trustDevice={trustDevice}
                  onBack={handleBackToCredentials}
                  onCodeChange={(value) => {
                    setMfaCode(value);
                    if (mfaError) setMfaError(undefined);
                  }}
                  onAutoSubmit={(value) => void handleMfaSubmit(value)}
                  onSubmit={(event) => {
                    event.preventDefault();
                    void handleMfaSubmit();
                  }}
                  onToggleBackupCode={() => {
                    setIsBackupCode((value) => !value);
                    setMfaCode('');
                    setMfaError(undefined);
                  }}
                  onTrustDeviceChange={setTrustDevice}
                />
              ) : (
                <CredentialsForm
                  control={control}
                  errors={errors}
                  usernameRef={usernameRef}
                  shouldAutoFocus={isDesktop}
                  showPassword={showPassword}
                  isLoading={isAuthenticating}
                  isPasskeySupported={isPasskeySupported}
                  onSubmit={handleSubmit(onSubmit)}
                  onTogglePassword={handleTogglePassword}
                  onMouseDownPassword={handleMouseDownPassword}
                  onPasskeyLogin={handlePasskeyLogin}
                />
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </>
  );
};

export default LoginPage;
