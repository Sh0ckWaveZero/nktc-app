import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { apiService } from '@/services/apiService';
import { queryKeys } from '@/libs/react-query/queryKeys';

// Fetch user by ID or username
export const useUser = (id: string) => {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => apiService.get(`/users/${id}`),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true, // Refresh when window gets focus
    refetchOnMount: true, // Refresh when component mounts
  });
};

// Fetch security status (MFA, passkey, sessions) for a user
export const useUserSecurityStatus = (id: string) => {
  return useQuery({
    queryKey: queryKeys.users.security(id),
    queryFn: () => apiService.get(`/users/${id}/security`),
    enabled: !!id,
    staleTime: 30 * 1000, // 30 seconds
  });
};

// Admin reset password for a user
export const useResetPasswordForAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      newPassword,
      confirmPassword,
    }: {
      id: string;
      newPassword: string;
      confirmPassword: string;
    }) => apiService.put(`/users/update/password/${encodeURIComponent(id)}`, { newPassword, confirmPassword }),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.security(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
    },
  });
};

// Admin reset MFA for a user
export const useResetMfaForAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiService.post(`/users/${id}/reset-mfa`),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.security(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};

// Admin reset passkey for a user
export const useResetPasskeyForAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiService.post(`/users/${id}/reset-passkey`),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.security(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};

export interface CreateUserPayload {
  username: string;
  password: string;
  role: 'Admin' | 'Executive' | 'Teacher' | 'Student' | 'Parent' | 'User';
  email?: string | null;
  title?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}

export interface UpdateUserPayload {
  id: string;
  role?: 'Admin' | 'Executive' | 'Teacher' | 'Student' | 'Parent' | 'User';
  status?: 'active' | 'inactive';
  email?: string | null;
  title?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}

// Admin create a standalone user account
export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => apiService.post('/users', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};

// Admin update user role, profile, or status (active/inactive)
export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...payload }: UpdateUserPayload) => apiService.patch(`/users/${encodeURIComponent(id)}`, payload),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};

export interface AccountSecurityPolicy {
  inactiveLockEnabled: boolean;
  inactiveLockDays: number;
  inactiveLockActivatedAt: string | null;
}

export const useAccountSecurityPolicy = () => {
  return useQuery({
    queryKey: [...queryKeys.users.all, 'security-policy'] as const,
    queryFn: async () => (await httpClient.get<AccountSecurityPolicy>(`${authConfig.userEndpoint}/security-policy`)).data,
    staleTime: 60 * 1000,
  });
};

export const useUpdateAccountSecurityPolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { inactiveLockEnabled: boolean; inactiveLockDays: number }) =>
      (await httpClient.put<AccountSecurityPolicy>(`${authConfig.userEndpoint}/security-policy`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...queryKeys.users.all, 'security-policy'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};

export const useUnlockUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, requirePasswordChange }: { id: string; requirePasswordChange?: boolean }) =>
      apiService.post(`/users/${encodeURIComponent(id)}/unlock`, { requirePasswordChange }),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};

export const useLockUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      apiService.post(`/users/${encodeURIComponent(id)}/lock`, { reason }),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};

export const useRequirePasswordChange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiService.post(`/users/${encodeURIComponent(id)}/require-password-change`),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
};
