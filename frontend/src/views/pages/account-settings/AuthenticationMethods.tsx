'use client';

import Alert from '@mui/material/Alert';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';

import MfaSection from './components/MfaSection';
import PasskeySection from './components/PasskeySection';
import { useAuthenticationMethods } from './hooks/useAuthenticationMethods';

/** จัดการ TOTP MFA, backup codes และ Passkey ของบัญชี */
const AuthenticationMethods = () => {
  const methods = useAuthenticationMethods();
  const { session, isSessionPending } = methods;

  if (isSessionPending) {
    return (
      <CardContent sx={{ display: 'flex', justifyContent: 'center' }}>
        <CircularProgress aria-label='กำลังโหลดวิธีเข้าสู่ระบบ' />
      </CardContent>
    );
  }

  if (!session) {
    return (
      <CardContent>
        <Alert severity='info'>กรุณาออกจากระบบแล้วเข้าสู่ระบบอีกครั้ง เพื่อจัดการ MFA และ Passkey</Alert>
      </CardContent>
    );
  }

  return (
    <CardContent>
      <Divider sx={{ mb: 4 }} />
      <MfaSection isMfaEnabled={session.user.twoFactorEnabled === true} methods={methods} />

      <Divider sx={{ my: 4 }} />
      <PasskeySection methods={methods} />
    </CardContent>
  );
};

export default AuthenticationMethods;
