import Typography from '@mui/material/Typography';

import { useUserSecurityStatus } from '@/hooks/queries';
import { useAuth } from '@/hooks/useAuth';
import { useSecurityReset } from '../hooks/useSecurityReset';
import SecurityMethodCard from './SecurityMethodCard';
import SecurityResetDialogs from './SecurityResetDialogs';

const getMfaStatus = (security?: { twoFactorEnabled?: boolean; twoFactorCount?: number }): string => {
  if (security?.twoFactorEnabled) return 'เปิดใช้งาน';

  return security?.twoFactorCount ? 'ปิดใช้งาน' : 'ยังไม่ได้ตั้งค่า';
};

const UserSecuritySection = ({ userId }: { userId: string }) => {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';
  const { data: securityRes, isLoading } = useUserSecurityStatus(userId);
  const security = securityRes?.data;
  const { resetTarget, openMfaReset, openPasskeyReset, closeReset, confirmReset, isResettingMfa, isResettingPasskey } =
    useSecurityReset();

  const passkeyStatus = security?.passkeyCount ? `ลงทะเบียนแล้ว ${security.passkeyCount} รายการ` : 'ยังไม่ได้ลงทะเบียน';

  return (
    <>
      <SecurityMethodCard
        method='mfa'
        userId={userId}
        title='การยืนยันตัวตนสองขั้นตอน (MFA)'
        status={getMfaStatus(security)}
        isLoading={isLoading}
        resetLabel='รีเซ็ต MFA'
        canReset={isAdmin}
        isResetDisabled={!security?.twoFactorEnabled || isResettingMfa}
        onReset={() => openMfaReset({ id: userId })}
      />
      <SecurityMethodCard
        method='passkey'
        userId={userId}
        title='Passkey'
        status={passkeyStatus}
        isLoading={isLoading}
        resetLabel='รีเซ็ต Passkey'
        canReset={isAdmin}
        isResetDisabled={!security?.passkeyCount || isResettingPasskey}
        onReset={() => openPasskeyReset({ id: userId })}
      />
      {!isAdmin && <Typography variant='body2'>เฉพาะผู้ดูแลระบบเท่านั้นที่สามารถรีเซ็ต MFA และ Passkey ได้</Typography>}
      <SecurityResetDialogs
        idPrefix='user'
        subject='ผู้ใช้'
        openType={resetTarget?.type}
        mfaTitle='รีเซ็ตการยืนยันตัวตนสองขั้นตอน (MFA)'
        passkeyTitle='รีเซ็ต Passkey'
        isResettingMfa={isResettingMfa}
        isResettingPasskey={isResettingPasskey}
        onConfirm={confirmReset}
        onClose={closeReset}
      />
    </>
  );
};

export default UserSecuritySection;
