'use client';

import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { toast } from 'react-toastify';
import Icon from '@/@core/components/icon';
import { useUser, useUserSecurityStatus, useResetMfaForAdmin, useResetPasskeyForAdmin } from '@/hooks/queries';
import { useAuth } from '@/hooks/useAuth';
import UserViewLeft from './UserViewLeft';
import ConfirmResetDialog from './ConfirmResetDialog';
import useImageQuery from '@/hooks/useImageQuery';

interface UserViewPageProps {
  id: string;
}

const UserViewPage = ({ id }: UserViewPageProps) => {
  const [resetTarget, setResetTarget] = useState<'mfa' | 'passkey' | null>(null);

  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';

  const { data: userData, isLoading, error } = useUser(id);
  const { data: securityRes, isLoading: securityLoading } = useUserSecurityStatus(id);
  const resetMfaMutation = useResetMfaForAdmin();
  const resetPasskeyMutation = useResetPasskeyForAdmin();

  // Extract user data (safe to do before conditional returns)
  const user = userData?.data;
  const security = securityRes?.data;

  // Get user image - MUST be called before any conditional returns
  const { image, isLoading: imageLoading } = useImageQuery(user?.account?.avatar || '');

  const handleConfirmReset = async () => {
    if (!resetTarget) return;
    const isMfa = resetTarget === 'mfa';
    const mutation = isMfa ? resetMfaMutation : resetPasskeyMutation;
    const successMsg = isMfa ? 'รีเซ็ต MFA สำเร็จ ผู้ใช้จะต้องเข้าสู่ระบบใหม่' : 'รีเซ็ต Passkey สำเร็จ ผู้ใช้จะต้องเข้าสู่ระบบใหม่';

    try {
      await mutation.mutateAsync(id);
      toast.success(successMsg);
      setResetTarget(null);
    } catch (error: any) {
      toast.error(error?.message || 'เกิดข้อผิดพลาดในการรีเซ็ต');
    }
  };

  // Handle error state
  if (error) {
    return (
      <Grid container spacing={6}>
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant='h6' color='error'>
                ไม่พบข้อมูลผู้ใช้งาน
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  if (isLoading || !userData) {
    return (
      <Grid container spacing={6}>
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant='h6'>กำลังโหลดข้อมูล...</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  // Format full name
  const fullName = user?.account
    ? `${user.account.title || ''} ${user.account.firstName || ''} ${user.account.lastName || ''}`.trim()
    : '';

  const mfaStatus = security?.twoFactorEnabled ? 'เปิดใช้งาน' : security?.twoFactorCount ? 'ปิดใช้งาน' : 'ยังไม่ได้ตั้งค่า';
  const passkeyStatus = security?.passkeyCount ? `ลงทะเบียนแล้ว ${security.passkeyCount} รายการ` : 'ยังไม่ได้ลงทะเบียน';

  return (
    <Grid container spacing={6}>
      {/* Back button */}
      <Grid size={12}>
        <Button
          id='user-view-back-button'
          component={Link}
          href='/apps/teacher/list'
          variant='text'
          startIcon={<Icon icon='mdi:arrow-left' fontSize={18} />}
          sx={{ color: 'text.secondary' }}
        >
          ย้อนกลับ
        </Button>
      </Grid>
      {/* Left sidebar with user info */}
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <UserViewLeft user={user} isLoading={imageLoading} image={image || undefined} fullName={fullName} />
      </Grid>
      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        <Card id={`user-security-mfa-card-${id}`} sx={{ mb: 6 }}>
          <CardContent
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
          >
            <Box>
              <Typography variant='h6'>การยืนยันตัวตนสองขั้นตอน (MFA)</Typography>
              <Typography id={`user-security-mfa-status-${id}`} variant='body2'>
                {securityLoading ? 'กำลังโหลด...' : mfaStatus}
              </Typography>
            </Box>
            {isAdmin && (
              <Button
                id={`user-reset-mfa-btn-${id}`}
                variant='outlined'
                color='error'
                size='small'
                disabled={!security?.twoFactorEnabled || resetMfaMutation.isPending}
                onClick={() => setResetTarget('mfa')}
                startIcon={<Icon icon='mdi:lock-reset' />}
              >
                รีเซ็ต MFA
              </Button>
            )}
          </CardContent>
        </Card>
        <Card id={`user-security-passkey-card-${id}`} sx={{ mb: 6 }}>
          <CardContent
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
          >
            <Box>
              <Typography variant='h6'>Passkey</Typography>
              <Typography id={`user-security-passkey-status-${id}`} variant='body2'>
                {securityLoading ? 'กำลังโหลด...' : passkeyStatus}
              </Typography>
            </Box>
            {isAdmin && (
              <Button
                id={`user-reset-passkey-btn-${id}`}
                variant='outlined'
                color='error'
                size='small'
                disabled={!security?.passkeyCount || resetPasskeyMutation.isPending}
                onClick={() => setResetTarget('passkey')}
                startIcon={<Icon icon='mdi:lock-reset' />}
              >
                รีเซ็ต Passkey
              </Button>
            )}
          </CardContent>
        </Card>
        {!isAdmin && <Typography variant='body2'>เฉพาะผู้ดูแลระบบเท่านั้นที่สามารถรีเซ็ต MFA และ Passkey ได้</Typography>}
      </Grid>
      {/* Reset confirmation dialog (MFA / Passkey) */}
      <ConfirmResetDialog
        dialogId='user-reset-mfa'
        open={resetTarget === 'mfa'}
        title='รีเซ็ตการยืนยันตัวตนสองขั้นตอน (MFA)'
        description='การรีเซ็ตจะลบรหัส TOTP และรหัสสำรองทั้งหมดของผู้ใช้รายนี้ ผู้ใช้จะต้องตั้งค่า MFA ใหม่อีกครั้ง'
        warning='ผู้ใช้จะถูกออกจากระบบทันทีและต้องเข้าสู่ระบบใหม่'
        confirmText='ยืนยันรีเซ็ต MFA'
        loading={resetMfaMutation.isPending}
        onConfirm={handleConfirmReset}
        onClose={() => setResetTarget(null)}
      />
      <ConfirmResetDialog
        dialogId='user-reset-passkey'
        open={resetTarget === 'passkey'}
        title='รีเซ็ต Passkey'
        description='การรีเซ็ตจะลบ passkey ทั้งหมดของผู้ใช้รายนี้ ผู้ใช้จะต้องลงทะเบียน passkey ใหม่อีกครั้ง'
        warning='ผู้ใช้จะถูกออกจากระบบทันทีและต้องเข้าสู่ระบบใหม่'
        confirmText='ยืนยันรีเซ็ต Passkey'
        loading={resetPasskeyMutation.isPending}
        onConfirm={handleConfirmReset}
        onClose={() => setResetTarget(null)}
      />
    </Grid>
  );
};

export default UserViewPage;
