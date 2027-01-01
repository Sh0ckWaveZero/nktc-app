import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';

import { useResetMfaForAdmin, useResetPasskeyForAdmin } from '@/hooks/queries';

const RESET_ERROR_MESSAGE = 'เกิดข้อผิดพลาดในการรีเซ็ต';

const getDefaultErrorMessage = (error: unknown): string =>
  (error as { message?: string } | null)?.message || RESET_ERROR_MESSAGE;

interface UseSecurityResetOptions {
  onSuccess?: () => void;
  getErrorMessage?: (error: unknown) => string;
}

/** รีเซ็ต MFA หรือ Passkey ของผู้ใช้หนึ่งคน หลังผู้ดูแลระบบยืนยัน */
export const useSecurityReset = <T extends { id: string }>({
  onSuccess,
  getErrorMessage = getDefaultErrorMessage,
}: UseSecurityResetOptions = {}) => {
  const resetMfaMutation = useResetMfaForAdmin();
  const resetPasskeyMutation = useResetPasskeyForAdmin();
  const [resetTarget, setResetTarget] = useState<{ account: T; type: 'mfa' | 'passkey' } | null>(null);

  const openMfaReset = useCallback((account: T) => setResetTarget({ account, type: 'mfa' }), []);
  const openPasskeyReset = useCallback((account: T) => setResetTarget({ account, type: 'passkey' }), []);
  const closeReset = () => setResetTarget(null);

  const confirmReset = async () => {
    if (!resetTarget) return;
    const isMfa = resetTarget.type === 'mfa';
    const mutation = isMfa ? resetMfaMutation : resetPasskeyMutation;

    try {
      await mutation.mutateAsync(resetTarget.account.id);
      toast.success(isMfa ? 'รีเซ็ต MFA สำเร็จ ผู้ใช้จะต้องเข้าสู่ระบบใหม่' : 'รีเซ็ต Passkey สำเร็จ ผู้ใช้จะต้องเข้าสู่ระบบใหม่');
      setResetTarget(null);
      onSuccess?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return {
    resetTarget,
    openMfaReset,
    openPasskeyReset,
    closeReset,
    confirmReset,
    isResettingMfa: resetMfaMutation.isPending,
    isResettingPasskey: resetPasskeyMutation.isPending,
  };
};
