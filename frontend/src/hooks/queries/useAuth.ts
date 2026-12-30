import { useQuery } from '@tanstack/react-query';
import { authConfig } from '@/configs/auth';
import { hasSessionHint } from '@/configs/session';
import httpClient from '@/@core/utils/http';
import { queryKeys } from '@/libs/react-query/queryKeys';

/**
 * Hook to get current user info
 * Auto-fetches on mount when the server session hint cookie is present
 */
export const useCurrentUser = () => {
  const hasSession = hasSessionHint();

  return useQuery({
    queryKey: queryKeys.users.current(),
    queryFn: async () => {
      const { data } = await httpClient.get(authConfig.meEndpoint as string);
      return data;
    },
    enabled: hasSession,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 401
  });
};
