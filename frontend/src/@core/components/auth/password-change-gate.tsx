'use client';

import type { ReactNode } from 'react';
import Dialog from '@mui/material/Dialog';
import { useAuth } from '@/hooks/useAuth';
import PasswordChangeForm from '@/views/pages/account-settings/components/password-change-form';

interface PasswordChangeGateProps {
  children: ReactNode;
}

/** แสดงเฉพาะฟอร์มบังคับเปลี่ยนรหัสผ่านก่อนโหลดหน้าและเมนูของทุก role */
export default function PasswordChangeGate({ children }: PasswordChangeGateProps) {
  const { user, logout } = useAuth();
  if (!user?.mustChangePassword) return children;

  return (
    <Dialog
      open
      fullWidth
      maxWidth='xs'
      aria-labelledby='password-change-title'
      aria-describedby='password-change-reason'
      sx={{ '& .MuiDialog-paper': { m: 3, width: 'calc(100% - 24px)', maxHeight: 'calc(100dvh - 24px)' } }}
    >
      <PasswordChangeForm onLogout={logout} />
    </Dialog>
  );
}
