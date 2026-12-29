import { useQuery } from '@tanstack/react-query';
import { authConfig } from '@/configs/auth';
import httpClient from '@/@core/utils/http';
import { queryKeys } from '@/libs/react-query/queryKeys';

/**
 * Hook to get current user info
 * Auto-fetches on mount if token exists
 */
export const useCurrentUser = () => {
  const storedToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  return useQuery({
    queryKey: queryKeys.users.current(),
    queryFn: async () => {
      const { data } = await httpClient.get(authConfig.meEndpoint as string);
      return data;
    },
    enabled: !!storedToken, // Only fetch if token exists
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 401
  });
};
