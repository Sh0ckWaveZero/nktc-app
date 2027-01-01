import { useEffect, useRef } from 'react';

import { authClient } from '@/libs/better-auth/client';

type PasskeyCapabilities = {
  conditionalGet?: boolean;
};

type PublicKeyCredentialApi = {
  getClientCapabilities?: () => Promise<PasskeyCapabilities>;
  isConditionalMediationAvailable?: () => Promise<boolean>;
};

const supportsConditionalGet = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !window.isSecureContext || !('PublicKeyCredential' in window)) {
    return false;
  }

  const pkc = (window as typeof window & { PublicKeyCredential?: PublicKeyCredentialApi }).PublicKeyCredential;
  if (!pkc) return false;

  if (typeof pkc.getClientCapabilities === 'function') {
    const capabilities = await pkc.getClientCapabilities();

    return capabilities.conditionalGet === true;
  }

  if (typeof pkc.isConditionalMediationAvailable === 'function') {
    return pkc.isConditionalMediationAvailable();
  }

  return false;
};

interface UsePasskeyConditionalLoginOptions {
  enabled: boolean;
  onSuccess: () => Promise<void>;
}

/**
 * เริ่ม Passkey Conditional UI (form autofill) แบบเงียบเมื่อเบราว์เซอร์รองรับและ RP ID ตรงกับโดเมน
 */
export const usePasskeyConditionalLogin = ({ enabled, onSuccess }: UsePasskeyConditionalLoginOptions) => {
  const onSuccessRef = useRef(onSuccess);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    if (!enabled) return;

    let isCancelled = false;

    const startConditionalLogin = async () => {
      try {
        const isSupported = await supportsConditionalGet();
        if (!isSupported || isCancelled) return;

        const result = await authClient.signIn.passkey({ autoFill: true });
        if (isCancelled || result.error || !result.data) return;

        await onSuccessRef.current();
      } catch {
        // การยกเลิกหรือ browser ไม่รองรับ Conditional UI ไม่ควรแสดง error บนหน้าเข้าสู่ระบบ
      }
    };

    void startConditionalLogin();

    return () => {
      isCancelled = true;
    };
  }, [enabled]);
};
