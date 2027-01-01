'use client';

import { Fragment } from 'react';

import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';

import MfaSection from './components/MfaSection';

import type { AuthenticationMethodsState } from './hooks/useAuthenticationMethods';

/** จัดการ TOTP MFA, backup codes และ Passkey ของบัญชี */
interface AuthenticationMethodsProps {
  methods: AuthenticationMethodsState;
}

const AuthenticationMethods = ({ methods }: AuthenticationMethodsProps) => {
  const { session, isSessionPending } = methods;

  if (isSessionPending) {
    return (
      <CardContent role='status' aria-busy='true' aria-label='กำลังโหลดวิธีเข้าสู่ระบบ'>
        {['mfa', 'passkey'].map((method) => (
          <Fragment key={method}>
            <Divider sx={{ my: 4 }} />
            <Skeleton variant='text' width='45%' height={32} />
            <Skeleton variant='text' width='70%' />
            <Skeleton variant='rounded' height={40} sx={{ mt: 3, maxWidth: 420 }} />
          </Fragment>
        ))}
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
    <Card>
      <CardContent>
        <MfaSection isMfaEnabled={session.user.twoFactorEnabled === true} methods={methods} />
      </CardContent>
    </Card>
  );
};
export default AuthenticationMethods;
