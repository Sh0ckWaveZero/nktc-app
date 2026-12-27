import { useCallback, useEffect, useReducer, useState } from 'react';
import { toast } from 'react-toastify';

import { authClient } from '@/libs/better-auth/client';
import { exchangeBetterAuthSession } from '@/libs/better-auth/exchange-session';

export interface PasskeyRecord {
  id: string;
  name?: string | null;
  deviceType: string;
  backedUp: boolean;
  createdAt?: Date | string | null;
}

interface TotpEnrollment {
  totpURI: string;
  backupCodes: string[];
}

interface BackupCodesState {
  codes: string[];
  isVisible: boolean;
}

type BackupCodesAction = { type: 'reset' } | { type: 'setCodes'; codes: string[] } | { type: 'toggleVisibility' };

const INITIAL_BACKUP_CODES_STATE: BackupCodesState = {
  codes: [],
  isVisible: false,
};

const backupCodesReducer = (state: BackupCodesState, action: BackupCodesAction): BackupCodesState => {
  switch (action.type) {
    case 'reset':
      return INITIAL_BACKUP_CODES_STATE;
    case 'setCodes':
      return { ...state, codes: action.codes, isVisible: false };
    case 'toggleVisibility':
      return { ...state, isVisible: !state.isVisible };
    default:
      return state;
  }
};

const getErrorMessage = (error: { message?: string } | null, fallback: string): string => error?.message || fallback;

/**
 * state ของ MFA และ Passkey อยู่รวมกันที่นี่ เพราะ refetch session ระหว่างยืนยัน MFA
 * อาจทำให้ส่วนแสดงผลถูก unmount ก่อนที่รหัสสำรองจะแสดง
 */
export const useAuthenticationMethods = () => {
  const { data: session, isPending: isSessionPending, refetch: refetchSession } = authClient.useSession();
  const [backupCodesState, dispatchBackupCodes] = useReducer(backupCodesReducer, INITIAL_BACKUP_CODES_STATE);
  const [isBusy, setIsBusy] = useState(false);
  const [passkeyName, setPasskeyName] = useState('');
  const [passkeys, setPasskeys] = useState<PasskeyRecord[]>([]);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [securityPassword, setSecurityPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [totpError, setTotpError] = useState(false);
  const [totpEnrollment, setTotpEnrollment] = useState<TotpEnrollment | null>(null);
  const { codes: backupCodes, isVisible: isBackupCodesVisible } = backupCodesState;

  const loadPasskeys = useCallback(async () => {
    if (!session) return;
    const result = await authClient.passkey.listUserPasskeys();
    if (result.error) {
      toast.error(getErrorMessage(result.error, 'โหลด Passkey ไม่สำเร็จ'));
      return;
    }
    setPasskeys(result.data || []);
  }, [session]);

  useEffect(() => {
    void loadPasskeys();
  }, [loadPasskeys]);

  const handleEnableMfa = async () => {
    if (!securityPassword) {
      toast.error('กรุณากรอกรหัสผ่านปัจจุบัน');
      return;
    }
    setIsBusy(true);
    try {
      const result = await authClient.twoFactor.enable({
        password: securityPassword,
        issuer: 'NKTC Student Management System',
      });
      if (result.error) throw new Error(getErrorMessage(result.error, 'เปิด MFA ไม่สำเร็จ'));
      if (result.data.method !== 'totp') throw new Error('เปิด MFA ไม่สำเร็จ');
      setTotpEnrollment({ totpURI: result.data.totpURI, backupCodes: result.data.backupCodes });
      dispatchBackupCodes({ type: 'reset' });
      setTotpCode('');
      setTotpError(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'เปิด MFA ไม่สำเร็จ');
    } finally {
      setIsBusy(false);
    }
  };

  const handleVerifyEnrollment = async (code = totpCode) => {
    const normalizedCode = code.replace(/\D/g, '').slice(0, 6);
    const enrollment = totpEnrollment;
    if (normalizedCode.length !== 6 || isBusy || !enrollment) return;

    setIsBusy(true);
    try {
      const result = await authClient.twoFactor.verifyTotp({ code: normalizedCode });
      if (result.error) {
        setTotpError(true);
        throw new Error(getErrorMessage(result.error, 'รหัสยืนยันไม่ถูกต้อง'));
      }
      await exchangeBetterAuthSession();
      await refetchSession();
      setTotpEnrollment(null);
      setTotpCode('');
      setTotpError(false);
      setSecurityPassword('');
      dispatchBackupCodes({ type: 'setCodes', codes: enrollment.backupCodes });
      toast.success('เปิดใช้งาน MFA แล้ว');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'รหัสยืนยันไม่ถูกต้อง');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisableMfa = async () => {
    if (!securityPassword) {
      toast.error('กรุณากรอกรหัสผ่านปัจจุบัน');
      return;
    }
    setIsBusy(true);
    try {
      const result = await authClient.twoFactor.disable({ password: securityPassword });
      if (result.error) throw new Error(getErrorMessage(result.error, 'ปิด MFA ไม่สำเร็จ'));
      await refetchSession();
      dispatchBackupCodes({ type: 'reset' });
      setSecurityPassword('');
      toast.success('ปิดใช้งาน MFA แล้ว');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'ปิด MFA ไม่สำเร็จ');
    } finally {
      setIsBusy(false);
    }
  };

  const handleGenerateBackupCodes = async () => {
    if (!securityPassword) {
      toast.error('กรุณากรอกรหัสผ่านปัจจุบัน');
      return;
    }
    setIsBusy(true);
    try {
      const result = await authClient.twoFactor.generateBackupCodes({ password: securityPassword });
      if (result.error) throw new Error(getErrorMessage(result.error, 'สร้างรหัสสำรองไม่สำเร็จ'));
      dispatchBackupCodes({ type: 'setCodes', codes: result.data.backupCodes });
      setSecurityPassword('');
      toast.success('สร้างรหัสสำรองชุดใหม่แล้ว กดแสดงรหัสเพื่อดู');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'สร้างรหัสสำรองไม่สำเร็จ');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDownloadBackupCodes = () => {
    if (!backupCodes.length || !isBackupCodesVisible) return;
    const blob = new Blob([`${backupCodes.join('\n')}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `nktc-backup-codes-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success('ดาวน์โหลดรหัสสำรองแล้ว');
  };

  const handleCopyBackupCodes = () => {
    if (!backupCodes.length || !isBackupCodesVisible) return;
    if (!navigator.clipboard) {
      toast.error('เบราว์เซอร์นี้ไม่รองรับการคัดลอกอัตโนมัติ');
      return;
    }
    void navigator.clipboard
      .writeText(backupCodes.join('\n'))
      .then(() => toast.success('คัดลอกรหัสสำรองแล้ว'))
      .catch(() => toast.error('คัดลอกรหัสสำรองไม่สำเร็จ'));
  };

  const handleAddPasskey = async () => {
    setIsBusy(true);
    try {
      const result = await authClient.passkey.addPasskey({
        name: passkeyName.trim() || undefined,
      });
      if (result.error) throw new Error(getErrorMessage(result.error, 'เพิ่ม Passkey ไม่สำเร็จ'));
      setPasskeyName('');
      await loadPasskeys();
      toast.success('เพิ่ม Passkey แล้ว');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'เพิ่ม Passkey ไม่สำเร็จ');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeletePasskey = async (id: string) => {
    setIsBusy(true);
    try {
      const result = await authClient.passkey.deletePasskey({ id });
      if (result.error) throw new Error(getErrorMessage(result.error, 'ลบ Passkey ไม่สำเร็จ'));
      setPendingDeleteId(null);
      await loadPasskeys();
      toast.success('ลบ Passkey แล้ว');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'ลบ Passkey ไม่สำเร็จ');
    } finally {
      setIsBusy(false);
    }
  };

  const handleTotpCodeChange = (value: string) => {
    setTotpCode(value);
    if (totpError) setTotpError(false);
    if (value.length === 6) void handleVerifyEnrollment(value);
  };

  return {
    session,
    isSessionPending,
    isBusy,
    securityPassword,
    setSecurityPassword,
    totpCode,
    totpError,
    totpEnrollment,
    handleTotpCodeChange,
    handleEnableMfa,
    handleVerifyEnrollment,
    handleDisableMfa,
    handleGenerateBackupCodes,
    backupCodes,
    isBackupCodesVisible,
    toggleBackupCodes: () => dispatchBackupCodes({ type: 'toggleVisibility' }),
    handleDownloadBackupCodes,
    handleCopyBackupCodes,
    passkeyName,
    setPasskeyName,
    passkeys,
    pendingDeleteId,
    setPendingDeleteId,
    handleAddPasskey,
    handleDeletePasskey,
  };
};

export type AuthenticationMethodsState = ReturnType<typeof useAuthenticationMethods>;
