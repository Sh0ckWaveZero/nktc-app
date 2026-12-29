import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authConfig } from '@/configs/auth';
import httpClient from '@/@core/utils/http';
import { queryKeys } from '@/libs/react-query/queryKeys';

const BADNESS_INDIVIDUAL_ENDPOINT = authConfig.badnessIndividualEndpoint as string;

/**
 * Hook to fetch badness records for a specific student
 */
export const useStudentBadnessRecords = (
  studentId: string,
  skip: number = 0,
  take: number = 10,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: queryKeys.badness.student(studentId),
    queryFn: async () => {
      const { data } = await httpClient.get(`${BADNESS_INDIVIDUAL_ENDPOINT}/${studentId}?skip=${skip}&take=${take}`);
      return data;
    },
    enabled: (options?.enabled ?? true) && !!studentId,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Hook to delete badness record
 */
export const useDeleteBadnessRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await httpClient.delete(`${BADNESS_INDIVIDUAL_ENDPOINT}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.badness.all });
    },
  });
};
