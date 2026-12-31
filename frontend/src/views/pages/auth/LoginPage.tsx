'use client';

// ** React Imports
import { useState, useEffect, type MouseEvent, useCallback, useSyncExternalStore } from 'react';

// ** MUI Components
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Skeleton from '@mui/material/Skeleton';
import useMediaQuery from '@mui/material/useMediaQuery';
import { styled, useTheme } from '@mui/material/styles';
import MuiCard, { type CardProps } from '@mui/material/Card';
import { AppTextField } from '@/@core/components/form';

// ** Form & Validation
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

// ** Next Imports
import NextLink from 'next/link';
import { useSearchParams } from 'next/navigation';

// ** Hooks & Utils
import CollegeLogo from '@/@core/components/college-logo';
import httpClient from '@/@core/utils/http';
import { useSettings } from '@/@core/hooks/useSettings';
import { useAuth } from '@/hooks/useAuth';
import { usePasskeyRpCheck } from '@/hooks/usePasskeyRpCheck';
import { hasSessionHint } from '@/configs/session';
import ModeToggler from '@/@core/layouts/components/shared-components/ModeToggler';
import { authConfig } from '@/configs/auth';
import OtpInput from '@/@core/components/otp-input/otp-input';
import { authClient } from '@/libs/better-auth/client';
import { exchangeBetterAuthSession } from '@/libs/better-auth/exchange-session';

// ** Components
import { usePasskeyConditionalLogin } from './hooks/usePasskeyConditionalLogin';
import CredentialsForm from './components/CredentialsForm';
import LoginArtwork from './components/login-artwork';
import LoginGlobalStyles from './components/LoginGlobalStyles';
import { VALIDATION_SCHEMA, type LoginFormData } from './utils/loginSchema';
import { resolveLoginErrorMessage, resolvePasskeyErrorMessage } from './utils/resolve-login-error';
import { resolveReturnUrl } from './utils/resolve-return-url';

// ** Constants
const DEFAULT_VALUES: LoginFormData = {
  username: '',
  password: '',
};

const MFA_ERROR_MESSAGE = 'รหัสยืนยันไม่ถูกต้องหรือหมดอายุ';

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
    <CollegeLogo variant='login' />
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
      <AppTextField
        id='login-mfa-code'
        autoFocus
        required
        label='รหัสสำรอง'
        value={code}
        onChange={(event) => onCodeChange(event.target.value)}
        autoComplete='one-time-code'
        error={Boolean(error)}
        helperText={error}
        slotProps={{
          htmlInput: {
            autoCapitalize: 'none',
            autoCorrect: 'off',
            enterKeyHint: 'done',
            inputMode: 'text',
            maxLength: 64,
            spellCheck: false,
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
  const [loginError, setLoginError] = useState<string>();
  const [isBackupCode, setIsBackupCode] = useState(false);
  const [isMfaStep, setIsMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState<string>();
  const [trustDevice, setTrustDevice] = useState(false);

  // ** Hooks
  const searchParams = useSearchParams();
  const theme = useTheme();
  const { settings, saveSettings } = useSettings();
  const { user, loading: isAuthLoading } = useAuth();
  const isPasskeySupported = useSyncExternalStore(emptySubscribe, getPasskeySupport, () => false);
  const hasActiveSessionHint = useSyncExternalStore(emptySubscribe, hasSessionHint, () => false);
  const { rpId, isRpMismatch } = usePasskeyRpCheck(isPasskeySupported);
  const isCheckingSession = (isAuthLoading && hasActiveSessionHint) || Boolean(user);

  // autoFocus only on desktop — avoids keyboard pop-up on mobile
  const isDesktop = useMediaQuery(theme.breakpoints.up('sm'));

  // ** Form
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    defaultValues: DEFAULT_VALUES,
    mode: 'onSubmit',
    resolver: zodResolver(VALIDATION_SCHEMA),
  });

  // ** Handlers
  const handleTogglePassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleMouseDownPassword = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  }, []);

  const completeLogin = useCallback(async () => {
    await exchangeBetterAuthSession();
    window.location.href = resolveReturnUrl(searchParams.get('returnUrl'), window.location.origin);
  }, [searchParams]);

  useEffect(() => {
    if (isAuthLoading || !user || isAuthenticating || isMfaStep) return;
    window.location.replace(resolveReturnUrl(searchParams.get('returnUrl'), window.location.origin));
  }, [isAuthLoading, user, isAuthenticating, isMfaStep, searchParams]);

  usePasskeyConditionalLogin({
    enabled: isPasskeySupported && Boolean(rpId) && !isRpMismatch && !isMfaStep && !isAuthLoading && !user,
    onSuccess: completeLogin,
  });

  const onSubmit = useCallback(
    async (data: LoginFormData) => {
      setLoginError(undefined);
      setIsAuthenticating(true);
      try {
        await httpClient.post(authConfig.prepareBetterAuthEndpoint as string, data);
        const result = await authClient.signIn.username({
          username: data.username,
          password: data.password,
        });

        if (result.error) {
          setLoginError(resolveLoginErrorMessage(result.error));
          return;
        }

        const authData = result.data as { twoFactorRedirect?: boolean } | null;
        if (authData?.twoFactorRedirect) {
          setMfaCode('');
          setMfaError(undefined);
          setIsMfaStep(true);
          return;
        }

        await completeLogin();
      } catch (error) {
        setLoginError(resolveLoginErrorMessage(error));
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
        setMfaError(MFA_ERROR_MESSAGE);
      } finally {
        setIsAuthenticating(false);
      }
    },
    [completeLogin, isAuthenticating, isBackupCode, mfaCode, trustDevice],
  );

  const handlePasskeyLogin = useCallback(async () => {
    setLoginError(undefined);
    setIsAuthenticating(true);
    try {
      const result = await authClient.signIn.passkey();
      if (result.error) {
        if ('code' in result.error && result.error.code === 'AUTH_CANCELLED') return;
        setLoginError(resolvePasskeyErrorMessage(result.error));
        return;
      }
      await completeLogin();
    } catch (error) {
      setLoginError(resolvePasskeyErrorMessage(error));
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
      <LoginArtwork />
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
        <Card id='login-card' sx={{ zIndex: 1, bgcolor: { xs: 'transparent', sm: 'background.paper' } }}>
          <CardContent
            id='login-card-content'
            sx={{
              padding: {
                xs: `max(env(safe-area-inset-top, 0px), 24px) max(env(safe-area-inset-right, 0px), 20px) max(env(safe-area-inset-bottom, 0px), 24px) max(env(safe-area-inset-left, 0px), 20px) !important`,
                sm: (theme) => `${theme.spacing(5, 4, 5)} !important`,
                md: (theme) => `${theme.spacing(6, 5, 6)} !important`,
                lg: (theme) => `${theme.spacing(7, 6, 7)} !important`,
              },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'safe center',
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
              {isCheckingSession ? (
                <Box
                  role='status'
                  aria-label='กำลังตรวจสอบสถานะการเข้าสู่ระบบ'
                  sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2, py: 2 }}
                >
                  <Skeleton variant='rounded' height={28} sx={{ width: '60%', mx: 'auto' }} />
                  <Skeleton variant='rounded' height={48} />
                  <Skeleton variant='rounded' height={48} />
                  <Skeleton variant='rounded' height={48} />
                </Box>
              ) : (
                <>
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
                    <>
                      {searchParams.get('passwordChanged') === '1' && !loginError && (
                        <Alert id='login-password-changed-alert' severity='success' sx={{ mb: 2.5, width: '100%' }}>
                          เปลี่ยนรหัสผ่านสำเร็จ กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่
                        </Alert>
                      )}
                      <CredentialsForm
                      control={control}
                      errors={errors}
                      loginError={loginError}
                      shouldAutoFocus={isDesktop}
                      showPassword={showPassword}
                      isLoading={isAuthenticating}
                      isPasskeySupported={isPasskeySupported}
                      passkeyMismatchRpId={isRpMismatch ? rpId : undefined}
                      onSubmit={handleSubmit(onSubmit)}
                      onTogglePassword={handleTogglePassword}
                      onMouseDownPassword={handleMouseDownPassword}
                      onPasskeyLogin={handlePasskeyLogin}
                    />
                    </>
                  )}
                </>
              )}
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography
                  id='login-privacy-link'
                  component={NextLink}
                  href='/privacy'
                  variant='caption'
                  color='text.secondary'
                  sx={{ textDecoration: 'underline' }}
                >
                  นโยบายความเป็นส่วนตัว (PDPA)
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </>
  );
};

export default LoginPage;
