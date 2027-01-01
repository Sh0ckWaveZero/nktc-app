'use client';

import { useQuery } from '@tanstack/react-query';

import httpClient from '@/@core/utils/http';

interface PasskeyConfig {
  rpId: string;
}

/** ตรวจว่า hostname ปัจจุบันตรงกับหรือเป็น subdomain ของ RP ID ตามกฎ WebAuthn */
export const isHostMatchingRpId = (hostname: string, rpId: string): boolean => {
  const normalizedHost = hostname.trim().toLowerCase();
  const normalizedRpId = rpId.trim().toLowerCase();
  if (!normalizedHost || !normalizedRpId) return true;
  return normalizedHost === normalizedRpId || normalizedHost.endsWith(`.${normalizedRpId}`);
};

/** ตรวจ Passkey RP ID ของ backend โดยไม่เขียนข้อมูลลงฐานข้อมูล */
export const usePasskeyRpCheck = (isEnabled: boolean) => {
  const { data } = useQuery({
    queryKey: ['auth', 'passkey-config'],
    queryFn: async () => (await httpClient.get<PasskeyConfig>('/auth/passkey-config')).data,
    enabled: isEnabled && typeof window !== 'undefined',
    staleTime: Infinity,
    retry: false,
  });

  const rpId = data?.rpId ?? '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const isRpMismatch = Boolean(isEnabled && rpId && hostname && !isHostMatchingRpId(hostname, rpId));

  return { rpId, hostname, isRpMismatch };
};
