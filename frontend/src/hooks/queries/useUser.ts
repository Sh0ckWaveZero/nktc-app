import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { queryKeys } from '@/libs/react-query/queryKeys';
import type { AuditLog, AuditLogParams, ChangePasswordRequest, ChangePasswordResponse } from '@/types/apps/userTypes';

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
    retry: false,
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
