'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Fingerprint, KeyRound, RotateCcw, ShieldCheck } from 'lucide-react';

import type { StatusTone } from '@/@core/components/dashboard/StatusBadge';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { useMay } from '@/hooks/useMay';
import { useUserSecurityStatus } from '@/hooks/queries';
import { useSecurityReset } from '../hooks/useSecurityReset';
import ResetPasswordDialog from './reset-password-dialog';
import SecurityMethodCard from './SecurityMethodCard';
import SecurityResetDialogs from './SecurityResetDialogs';

interface UserSecuritySectionProps {
  userId: string;
  username?: string;
}

const getMfaStatus = (security?: { twoFactorEnabled?: boolean; twoFactorCount?: number }): {
  label: string;
  tone: StatusTone;
} => {
  if (security?.twoFactorEnabled) return { label: 'เปิดใช้งาน', tone: 'success' };
  if (security?.twoFactorCount) return { label: 'ปิดใช้งาน', tone: 'warning' };
  return { label: 'ยังไม่ได้ตั้งค่า', tone: 'neutral' };
};

const UserSecuritySection = ({ userId, username }: UserSecuritySectionProps) => {
  const mayRead = useMay('accounts.read');
  const mayReset = useMay('accounts.update');
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const { data: securityRes, isLoading, isError, refetch } = useUserSecurityStatus(mayRead ? userId : '');
  const security = securityRes?.data;
  const { resetTarget, openMfaReset, openPasskeyReset, closeReset, confirmReset, isResettingMfa, isResettingPasskey } =
    useSecurityReset();

  if (!mayRead) return <Alert severity='info'>ไม่มีสิทธิ์ดูข้อมูลความปลอดภัยของบัญชีนี้</Alert>;
  if (isError) {
    return (
      <Alert severity='error' action={<Button onClick={() => void refetch()}>ลองอีกครั้ง</Button>}>
        โหลดข้อมูลความปลอดภัยไม่สำเร็จ
      </Alert>
    );
  }

  const mfaStatus = getMfaStatus(security);
  const hasPasskeys = Boolean(security?.passkeyCount);
  const passkeyStatus = hasPasskeys ? `ลงทะเบียนแล้ว ${security?.passkeyCount} รายการ` : 'ยังไม่ได้ลงทะเบียน';

  return (
    <>
      <Card component='section' id='user-security-section' aria-labelledby='user-security-section-title'>
        <Box sx={{ p: { xs: 4, sm: 5 }, pb: { xs: 3, sm: 4 }, display: 'flex', columnGap: 2.5, alignItems: 'flex-start' }}>
          <Box
            aria-hidden='true'
            sx={(theme) => ({
              width: 40,
              height: 40,
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              borderRadius: SHAPE_TOKENS.control,
              backgroundColor: DESIGN_COLORS.softStatus.info.light[0],
              color: DESIGN_COLORS.softStatus.info.light[1],
              ...theme.applyStyles('dark', {
                backgroundColor: DESIGN_COLORS.softStatus.info.dark[0],
                color: DESIGN_COLORS.softStatus.info.dark[1],
              }),
            })}
          >
            <ShieldCheck size={20} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography id='user-security-section-title' component='h2' variant='h6'>
              ความปลอดภัยและการเข้าสู่ระบบ
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              จัดการรหัสผ่านและการยืนยันตัวตนของบัญชีนี้
            </Typography>
          </Box>
        </Box>
        <Stack divider={<Divider flexItem />} sx={{ borderTop: 1, borderColor: 'divider' }}>
          <SecurityMethodCard
            method='password'
            userId={userId}
            icon={<KeyRound />}
            iconTone='primary'
            title='รหัสผ่าน'
            description='ตั้งรหัสผ่านใหม่แทนรหัสเดิม เซสชันที่ใช้งานอยู่จะถูกออกจากระบบทันที'
            isLoading={false}
            resetLabel='รีเซ็ตรหัสผ่าน'
            resetColor='inherit'
            resetIcon={<KeyRound size={15} />}
            canReset={mayReset}
            isResetDisabled={false}
            onReset={() => setIsPasswordDialogOpen(true)}
          />
          <SecurityMethodCard
            method='mfa'
            userId={userId}
            icon={<ShieldCheck />}
            iconTone={security?.twoFactorEnabled ? 'success' : 'neutral'}
            title='การยืนยันตัวตนสองขั้นตอน (MFA)'
            description='ใช้รหัส TOTP 6 หลักและรหัสสำรองจากแอปยืนยันตัวตน'
            status={mfaStatus.label}
            statusTone={mfaStatus.tone}
            isLoading={isLoading}
            resetLabel='รีเซ็ต MFA'
            resetColor='error'
            resetIcon={<RotateCcw size={15} />}
            canReset={mayReset}
            isResetDisabled={!security?.twoFactorEnabled || isResettingMfa}
            onReset={() => openMfaReset({ id: userId })}
          />
          <SecurityMethodCard
            method='passkey'
            userId={userId}
            icon={<Fingerprint />}
            iconTone={hasPasskeys ? 'success' : 'neutral'}
            title='Passkey'
            description='เข้าสู่ระบบด้วยลายนิ้วมือ ใบหน้า หรืออุปกรณ์ที่เชื่อถือได้'
            status={passkeyStatus}
            statusTone={hasPasskeys ? 'success' : 'neutral'}
            isLoading={isLoading}
            resetLabel='รีเซ็ต Passkey'
            resetColor='error'
            resetIcon={<RotateCcw size={15} />}
            canReset={mayReset}
            isResetDisabled={!hasPasskeys || isResettingPasskey}
            onReset={() => openPasskeyReset({ id: userId })}
          />
        </Stack>
        {!mayReset && (
          <Box sx={{ px: { xs: 4, sm: 5 }, py: 2.5, borderTop: 1, borderColor: 'divider', bgcolor: 'action.hover' }}>
            <Typography variant='caption' color='text.secondary'>
              เฉพาะผู้ที่มีสิทธิ์แก้ไขบัญชีผู้ใช้จึงรีเซ็ตรหัสผ่าน MFA และ Passkey ได้
            </Typography>
          </Box>
        )}
      </Card>
      <ResetPasswordDialog
        open={isPasswordDialogOpen}
        userId={userId}
        username={username}
        onClose={() => setIsPasswordDialogOpen(false)}
      />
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
