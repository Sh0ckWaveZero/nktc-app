import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '@/@core/utils/http';
import { queryKeys } from '@/libs/react-query/queryKeys';

export interface ConsentPurpose {
  key: string;
  title: string;
  description: string;
  required: boolean;
  isSensitive: boolean;
}

export interface ConsentItem extends ConsentPurpose {
  granted: boolean;
  policyVersion: string | null;
  grantedByRole: string | null;
  guardianNote: string | null;
  updatedAt: string | null;
}

export interface PrivacyPolicyData {
  policyVersion: string;
  controller: {
    name: string;
    acronym: string;
    contactEmail: string;
    dataResidency: string;
  };
  dpo?: {
    name: string | null;
    email: string;
    phone: string | null;
  };
  purposes: ConsentPurpose[];
  retentionPolicies: Array<{ dataCategory: string; duration: string }>;
  cookies: Array<{ name: string; purpose: string; duration: string }>;
}

export type DsarType = 'ACCESS' | 'PORTABILITY' | 'RECTIFICATION' | 'ERASURE' | 'OBJECTION';
export type DsarStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED';

export interface DataSubjectRequestRow {
  id: string;
  type: DsarType;
  status: DsarStatus;
  reason: string | null;
  adminNote: string | null;
  handledBy?: string | null;
  handledAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    username: string;
    role: string;
    account?: {
      title: string | null;
      firstName: string | null;
      lastName: string | null;
    } | null;
  };
}

const unwrapData = <T,>(payload: T | { success: boolean; data: T }): T => {
  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return (payload as { success: boolean; data: T }).data;
  }
  return payload as T;
};

export const usePrivacyPolicy = () =>
  useQuery({
    queryKey: queryKeys.privacy.policy(),
    queryFn: async () => {
      const { data } = await httpClient.get<PrivacyPolicyData | { success: boolean; data: PrivacyPolicyData }>(
        '/privacy/policy',
      );
      return unwrapData(data);
    },
    staleTime: 10 * 60 * 1000,
  });

export const useMyConsents = () =>
  useQuery({
    queryKey: queryKeys.privacy.consents(),
    queryFn: async () => {
      const { data } = await httpClient.get<
        { policyVersion: string; items: ConsentItem[] } | { success: boolean; data: { policyVersion: string; items: ConsentItem[] } }
      >('/privacy/consents');
      return unwrapData(data);
    },
  });

export const useUpdateConsent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { purpose: string; granted: boolean; guardianNote?: string }) => {
      const { data } = await httpClient.put('/privacy/consents', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.privacy.consents() });
    },
  });
};

export const useMyDataRequests = () =>
  useQuery({
    queryKey: queryKeys.privacy.myRequests(),
    queryFn: async () => {
      const { data } = await httpClient.get<
        DataSubjectRequestRow[] | { success: boolean; data: DataSubjectRequestRow[] }
      >('/privacy/requests/me');
      return unwrapData(data);
    },
  });

export const useCreateDataRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { type: DsarType; reason?: string }) => {
      const { data } = await httpClient.post('/privacy/requests', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.privacy.all });
    },
  });
};

export const useAdminDataRequests = (enabled: boolean, status?: DsarStatus) =>
  useQuery({
    queryKey: queryKeys.privacy.allRequests(status),
    enabled,
    queryFn: async () => {
      const params = status ? { status, take: 100 } : { take: 100 };
      const { data } = await httpClient.get<
        { rows: DataSubjectRequestRow[]; total: number } | { success: boolean; data: { rows: DataSubjectRequestRow[]; total: number } }
      >('/privacy/requests', { params });
      return unwrapData(data);
    },
  });

export const useUpdateDataRequestStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: string; status: DsarStatus; adminNote?: string }) => {
      const { data } = await httpClient.patch(`/privacy/requests/${encodeURIComponent(id)}`, {
        status,
        adminNote,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.privacy.all });
    },
  });
};

export const useAnonymizeDataRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await httpClient.post(`/privacy/requests/${encodeURIComponent(id)}/anonymize`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.privacy.all });
    },
  });
};

export const downloadMyPersonalData = async (): Promise<void> => {
  const { data } = await httpClient.get('/privacy/my-data/export', { responseType: 'blob' });
  const blob = data instanceof Blob ? data : new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `my-personal-data-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
