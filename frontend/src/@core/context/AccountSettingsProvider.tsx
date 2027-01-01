'use client';

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import httpClient from '@/@core/utils/http';
import { apiConfig } from '@/configs/api';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { pickAppearance, type Appearance } from './appearance-preference';
import { SettingsProvider } from './SettingsProvider';
import { restoreSettings } from './settings-storage';
import { initialSettings } from './settingsContext';

const endpoint = apiConfig.endpoint('/auth/me/appearance');

interface AccountSettingsProps {
  userId: string;
  storageKey: string;
  children: ReactNode;
}

interface PreferenceResponse {
  userId: string;
  appearance: Appearance | null;
}

/** ซิงก์รูปลักษณ์ของบัญชีปัจจุบัน โดยเรียงคำขอบันทึกตามลำดับ */
const AccountSettingsProvider = ({ userId, storageKey, children }: AccountSettingsProps) => {
  const client = useQueryClient();
  const queryKey = queryKeys.appearance(userId);
  const pending = useRef<Appearance | null>(null);
  const { data } = useQuery({
    queryKey,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }) => {
      const response = await httpClient.get<PreferenceResponse | { data: PreferenceResponse }>(endpoint, { signal });
      const preference = 'data' in response.data ? response.data.data : response.data;
      if (preference.userId !== userId) throw new Error('Account changed');
      return preference;
    },
  });
  const { mutate, isPending, isError } = useMutation({
    scope: { id: storageKey },
    retry: 1,
    mutationFn: async (appearance: Appearance) => {
      await httpClient.put(endpoint, { userId, appearance });
    },
    onSuccess: (_, appearance) => {
      if (pending.current !== appearance) return;
      pending.current = null;
      void client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, { userId, appearance });
    },
    onError: (_, appearance) => {
      if (pending.current === appearance) toast.error('ซิงก์รูปลักษณ์ไม่สำเร็จ กรุณาลองอีกครั้ง');
    },
  });
  const save = useCallback(
    (appearance: Appearance) => {
      pending.current = appearance;
      mutate(appearance);
    },
    [mutate],
  );
  const remote = isPending || isError ? undefined : data?.appearance;

  useEffect(() => {
    // Nothing is saved for this account yet, so what this browser has becomes its first saved appearance.
    if (remote === undefined || remote?.isNewYearEnabled !== undefined) return;
    const cached = restoreSettings(storageKey) ?? initialSettings;
    if (remote === null) save(pickAppearance(cached));
    else if (cached.isNewYearEnabled) save({ ...remote, isNewYearEnabled: true });
  }, [remote, save, storageKey]);

  return (
    <SettingsProvider
      storageKey={storageKey}
      // The user is only known after hydration, so storage is safe to read on the first render.
      restoreOnFirstRender
      remote={remote}
      onSave={save}
    >
      {children}
    </SettingsProvider>
  );
};

export default AccountSettingsProvider;
