import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { queryKeys } from '@/libs/react-query/queryKeys';
import type {
  AuditLog,
  AuditLogParams,
  ChangePasswordRequest,
  ChangePasswordResponse,
  UserDataType,
} from '@/types/apps/userTypes';

/**
 * Hook to fetch user by ID
 * @param userId - User ID to fetch
 * @param enabled - Whether to enable auto-fetching
 */
export const useUserById = (userId: string, enabled = true) => {
  return useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: async () => {
      const { data } = await httpClient.get(`${authConfig.userEndpoint}/${userId}`);
      return data as UserDataType;
    },
    enabled: enabled && !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to fetch audit logs for a user, or for everyone when userName is null
 * Server-side paginated with skip/take
 * รองรับทั้ง plain array และ { data, total } จาก backend
 */
export const useAuditLogs = ({ userName, skip = 0, take = 10, type, date, q, actor }: AuditLogParams) => {
  const url =
    userName === null
      ? authConfig.auditLogEndpoint
      : `${authConfig.userEndpoint}/audit-logs/${encodeURIComponent(userName)}`;

  return useQuery({
    queryKey: queryKeys.users.auditLogs(userName, { skip, take, type, date, q, actor }),
    queryFn: async () => {
      const { data } = await httpClient.get(url, {
        params: { skip, take, type, date, q, actor },
      });
      // normalize: backend อาจส่ง plain array หรือ { data, total }
      if (Array.isArray(data)) {
        return { data, total: data.length } as { data: AuditLog[]; total: number };
      }
      return data as { data: AuditLog[]; total: number };
    },
    enabled: userName !== '',
    placeholderData: keepPreviousData,
    staleTime: 0, // a change made a moment ago must be listed
  });
};

/**
 * Hook to change user password
 * Requires re-authentication after success
 *
 * @example
 * ```tsx
 * const { mutate: changePassword, isPending } = useChangePassword();
 *
 * const handleSubmit = (data) => {
 *   changePassword({
 *     currentPassword: data.currentPassword,
 *     newPassword: data.newPassword,
 *     confirmPassword: data.confirmNewPassword
 *   }, {
 *     onSuccess: () => {
 *       toast.success('Password changed successfully');
 *       // Re-login with new password
 *     },
 *     onError: (error) => {
 *       toast.error(error.message);
 *     }
 *   });
 * };
 * ```
 */
export const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ChangePasswordRequest) => {
      const response = await httpClient.put(`${authConfig.changePasswordEndpoint}`, data);
      return response.data as ChangePasswordResponse;
    },
    onSuccess: () => {
      // Invalidate current user query to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.users.current() });
    },
  });
};

/**
 * Hook to update user profile
 * Automatically invalidates related queries
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileData: any) => {
      const { data } = await httpClient.put(`${authConfig.userEndpoint}/${profileData.id}`, profileData);
      return data;
    },
    onSuccess: (data, variables) => {
      // Update current user in cache
      queryClient.setQueryData(queryKeys.users.current(), data);

      // Invalidate user detail query
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(variables.id) });

      // Invalidate all users list
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

/**
 * Hook to reset password by admin
 * Admin-only operation
 */
export const useResetPasswordByAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { teacher: { id: string }; newPassword: string }) => {
      const response = await httpClient.put(`${authConfig.userEndpoint}/update/password/${data.teacher.id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

/**
 * Hook to create new user
 * Admin operation
 */
export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userData: any) => {
      const { data } = await httpClient.post(authConfig.userEndpoint as string, userData);
      return data;
    },
    onSuccess: () => {
      // Invalidate users list to show new user
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

/**
 * Hook to delete user
 * Admin operation
 */
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await httpClient.delete(`${authConfig.userEndpoint}/${userId}`);
      return data;
    },
    onSuccess: () => {
      // Invalidate users list to remove deleted user
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};
