import { use } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import type { PermissionRole, Permissions } from '@/configs/permissions';
import { AuthContext } from '@/context/AuthContext';
import { queryKeys } from '@/libs/react-query/queryKeys';

export type RolePermissions = Record<PermissionRole, Permissions>;

interface RolePermissionsResponse {
  roles: RolePermissions;
  defaults: RolePermissions;
  counts?: Partial<Record<PermissionRole, number>>;
}

const rolesEndpoint = `${authConfig.permissionsEndpoint}/roles`;

// The first request can leave before AxiosInterceptor is there to take the data out of the response
const unwrap = <T extends object>(body: T | { data: T }): T => ('data' in body ? body.data : body);

const useCurrentPermissionsQuery = () => {
  const { user } = use(AuthContext);
  const role = user?.role;

  return useQuery({
    queryKey: queryKeys.permissions.mine(role),
    queryFn: async () => {
      const { data } = await httpClient.get(authConfig.permissionsEndpoint);
      return unwrap<{ permissions: Permissions }>(data).permissions;
    },
    enabled: Boolean(role) && !user?.mustChangePassword,
    staleTime: 60 * 1000,
  });
};

/** What the signed-in user may do. Undefined until it is known; the ability then uses the defaults of the role. */
export const useCurrentPermissions = (): Permissions | undefined => useCurrentPermissionsQuery().data;

/** True until the first answer. After a failed request the role's defaults are used instead of waiting for the retry. */
export const useIsLoadingPermissions = (): boolean => {
  const { isLoading, failureCount } = useCurrentPermissionsQuery();
  return isLoading && failureCount === 0;
};

export const useRolePermissions = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: queryKeys.permissions.roles(),
    queryFn: async () => {
      const { data } = await httpClient.get(rolesEndpoint);
      return unwrap<RolePermissionsResponse>(data);
    },
    enabled: options?.enabled ?? true,
  });

export const useUpdateRolePermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roles: RolePermissions) => {
      const { data } = await httpClient.put(rolesEndpoint, { roles });
      return unwrap<RolePermissionsResponse>(data);
    },
    // The admin's own menu follows too
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.permissions.roles(), data);
      return queryClient.invalidateQueries({ queryKey: queryKeys.permissions.mine() });
    },
  });
};
