import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authConfig } from '@/configs/auth';
import httpClient from '@/@core/utils/http';
import { queryKeys } from '@/libs/react-query/queryKeys';

interface VisitQuery {
  classroomId?: string;
  academicYear?: string;
  visitNo?: string;
  departmentId?: string;
  studentId?: string;
  skip?: number;
  take?: number;
  [key: string]: any;
}

export interface VisitMapData {
  mapSource?: 'google-maps';
  googleMapsUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  coordinates?: string | null;
  placeLabel?: string | null;
  landmark?: string | null;
  travelNote?: string | null;
}

export interface VisitDetailData {
  mapData?: VisitMapData | null;
  sdqAssessments?: any[] | null;
}

export interface TeacherVisitStudentRow {
  id: string;
  studentKey: string;
  studentId: string;
  fullName: string;
  classroomId?: string | null;
  classroomName: string;
  visitId: string | null;
  visitDate: string | Date | null;
  visitNo: number | null;
  academicYear: string;
  visitStatus: 'recorded' | 'pending';
  images: string[];
  visitDetail?: VisitDetailData | null;
  visitMap?: string | null;
}

export interface AdminVisitSummaryRow {
  id: string;
  teacherName: string;
  visitDate: string;
  latestRecordedAt?: string;
  departmentName: string;
  classroomName: string;
  recordedStudentCount: number;
  studentCount: number;
}

export interface VisitPayload {
  studentKey: string;
  studentId: string;
  classroomId: string;
  visitDate: string;
  images: string[];
  academicYear?: string;
  visitDetail?: VisitDetailData | null;
  visitMap?: string | null;
}

interface TeacherVisitStudentsOptions {
  enabled?: boolean;
  advisorClassroomIds?: readonly string[];
}

const unwrapVisitArrayResponse = <T>(response: unknown): T[] => {
  if (Array.isArray(response)) {
    return response as T[];
  }

  if (
    response &&
    typeof response === 'object' &&
    'data' in response &&
    Array.isArray((response as { data: unknown[] }).data)
  ) {
    return (response as { data: T[] }).data;
  }

  return [];
};

const getStableClassroomIds = (classroomIds?: readonly string[]) =>
  Array.from(new Set((classroomIds ?? []).filter(Boolean))).sort((left, right) => left.localeCompare(right));

/**
 * Hook to fetch advisor students with their latest visit status.
 * Backend scopes results to the authenticated teacher's assigned classrooms.
 */
export const useTeacherVisitStudents = (
  params?: Pick<VisitQuery, 'classroomId' | 'academicYear'>,
  options?: TeacherVisitStudentsOptions,
) => {
  const advisorClassroomIds = getStableClassroomIds(options?.advisorClassroomIds);

  return useQuery({
    queryKey: queryKeys.visits.list({ ...params, scope: 'teacher-students', advisorClassroomIds }),
    queryFn: async () => {
      const { data } = await httpClient.get(`${authConfig.visitEndpoint}/teacher/students`, {
        params,
      });
      return unwrapVisitArrayResponse<TeacherVisitStudentRow>(data);
    },
    enabled: options?.enabled ?? true,
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Hook to fetch admin visit summary rows scoped by advisor classrooms
 * with the latest saved date for each teacher/department scope.
 */
export const useAdminVisitSummaryReport = (
  params?: Pick<VisitQuery, 'classroomId' | 'academicYear' | 'visitNo' | 'departmentId'>,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: queryKeys.visits.list({ ...params, scope: 'admin-summary' }),
    queryFn: async () => {
      const { data } = await httpClient.get(`${authConfig.visitEndpoint}/report/summary`, {
        params,
      });
      return unwrapVisitArrayResponse<AdminVisitSummaryRow>(data);
    },
    enabled: options?.enabled ?? true,
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Hook to create visit record
 */
export const useCreateVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: VisitPayload) => {
      const { data } = await httpClient.post(authConfig.visitEndpoint!, params);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all });
    },
  });
};

/**
 * Hook to append an SDQ assessment to a student
 */
export const useAddSdqAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { studentKey: string; assessment: object }) => {
      const { data } = await httpClient.post(`${authConfig.visitEndpoint}/sdq-assessments`, params);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all });
    },
  });
};

/**
 * Hook to update visit record
 */
export const useUpdateVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ visitId, params }: { visitId: string; params: VisitPayload }) => {
      const { data } = await httpClient.put(`${authConfig.visitEndpoint}/${visitId}`, params);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.detail(variables.visitId) });
    },
  });
};
