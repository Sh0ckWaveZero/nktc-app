import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authConfig } from '@/configs/auth';
import httpClient from '@/@core/utils/http';
import { queryKeys } from '@/libs/react-query/queryKeys';

export interface TeacherLoginDay {
  /** YYYY-MM-DD ตามเวลาไทย */
  date: string;
  /** เวลาที่ลงชื่อเข้าใช้สำเร็จ เรียงจากเช้าไปเย็น */
  logins: string[];
  /** รายการที่ทำ เช่น เช็คชื่อหรือแก้ข้อมูล ไม่รวมการลงชื่อเข้าใช้ */
  actionCount: number;
  failedCount: number;
}

export interface TeacherLoginHistory {
  from: string;
  to: string;
  /** ปี ค.ศ. ที่เลือกดูได้ ใหม่ไปเก่า */
  years: number[];
  /** เฉพาะวันที่มีบันทึก */
  days: TeacherLoginDay[];
}

/** ไม่ส่งปีคือ 365 วันล่าสุด */
export const useTeacherLoginHistory = (teacherId: string, year?: number) =>
  useQuery({
    queryKey: queryKeys.teachers.logins(teacherId, year),
    queryFn: async () =>
      (
        await httpClient.get<TeacherLoginHistory>(`${authConfig.teacherEndpoint}/${teacherId}/logins`, {
          params: { year },
        })
      ).data,
    // The year on screen stays until the next one is loaded
    placeholderData: keepPreviousData,
  });

interface TeacherQuery {
  q?: string;
  search?: string;
  firstName?: string;
  lastName?: string;
  departmentId?: string;
  [key: string]: any;
}

export interface TeacherImportError {
  row: number;
  message: string;
}

export interface TeacherImportResult {
  success: boolean;
  message: string;
  total: number;
  imported: number;
  updated: number;
  failed: number;
  errors: TeacherImportError[];
}

export interface TeacherPageQuery {
  q?: string;
  skip?: number;
  take?: number;
}

export interface TeacherPage<TRow> {
  rows: TRow[];
  /** จำนวนแถวที่ตรงกับคำค้นหาทั้งหมด ไม่ใช่เฉพาะหน้านี้ */
  total: number;
}

export interface TeacherStats {
  total: number;
  active: number;
  withClassrooms: number;
}

// ค่าเริ่มต้นเมื่อไม่ส่งพารามิเตอร์ เท่ากับที่ server ใช้
const DEFAULT_SKIP = 0;
const DEFAULT_TAKE = 20;
/** จำนวนแถวต่อคำขอเมื่อต้องใช้รายชื่อทั้งหมด เช่น ตอน export */
export const TEACHER_BULK_PAGE_SIZE = 1000;
const STALE_TIME = 5 * 60 * 1000;

// The list endpoint answers { data: [...] } or { success, data: [...] }; older versions answered with a bare array
const unwrapTeacherRows = <TRow>(response: any): TRow[] => {
  if (Array.isArray(response)) {
    return response;
  }
  const rows = response?.data;
  return Array.isArray(rows) ? rows : [];
};

const fetchTeacherPage = async <TRow>(params: TeacherPageQuery): Promise<TeacherPage<TRow>> => {
  const { data } = await httpClient.get(authConfig.teacherEndpoint as string, {
    params,
  });
  const rows = unwrapTeacherRows<TRow>(data);
  const total = typeof data?.total === 'number' ? data.total : rows.length;
  return { rows, total };
};

/**
 * Hook to fetch teachers list
 */
export const useTeachers = (params?: TeacherQuery, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.teachers.list(params),
    queryFn: async () => {
      const { data } = await httpClient.get(authConfig.teacherEndpoint as string, {
        params,
      });
      return unwrapTeacherRows<any>(data);
    },
    enabled: options?.enabled ?? true,
    staleTime: STALE_TIME,
  });
};

/**
 * Hook ขอรายชื่อครูหน้าเดียวจาก server พร้อมจำนวนแถวทั้งหมด สำหรับตารางที่แบ่งหน้าฝั่ง server
 */
export const useTeacherPage = <TRow>(query: TeacherPageQuery, options?: { enabled?: boolean }) => {
  const params = {
    ...(query.q ? { q: query.q } : {}),
    skip: query.skip ?? DEFAULT_SKIP,
    take: query.take ?? DEFAULT_TAKE,
  };
  return useQuery({
    queryKey: queryKeys.teachers.page(params),
    queryFn: () => fetchTeacherPage<TRow>(params),
    // ให้แถวหน้าเดิมอยู่ต่อจนกว่าหน้าใหม่จะมาถึง ตารางจึงไม่ว่างชั่วขณะเปลี่ยนหน้า
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME,
    enabled: options?.enabled,
  });
};

/**
 * โหลดครูทุกคนที่ตรงกับคำค้นหาทีละหน้า สำหรับงานที่ต้องใช้รายชื่อครบ เช่น การ export
 */
export const fetchAllTeachers = async <TRow>(q = ''): Promise<TRow[]> => {
  const params = q ? { q } : {};
  let page = await fetchTeacherPage<TRow>({ ...params, skip: DEFAULT_SKIP, take: TEACHER_BULK_PAGE_SIZE });
  const teachers = [...page.rows];
  while (page.rows.length === TEACHER_BULK_PAGE_SIZE) {
    page = await fetchTeacherPage<TRow>({ ...params, skip: teachers.length, take: TEACHER_BULK_PAGE_SIZE });
    teachers.push(...page.rows);
  }
  return teachers;
};

/**
 * Hook ขอจำนวนครูทั้งหมด จำนวนที่เปิดใช้งาน และจำนวนที่เป็นครูประจำชั้น โดยนับเฉพาะครูที่ตรงกับคำค้นหาเมื่อส่งมา
 */
export const useTeacherStats = (q = '') => {
  return useQuery({
    queryKey: queryKeys.teachers.stats(q),
    queryFn: async () => {
      const { data } = await httpClient.get(`${authConfig.teacherEndpoint}/stats`, { params: q ? { q } : undefined });
      return data as TeacherStats;
    },
    staleTime: STALE_TIME,
  });
};

/**
 * Hook to fetch classrooms and students by teacher ID
 * Returns classrooms with nested students for a specific teacher
 */
export const useTeacherStudents = (teacherId: string) => {
  return useQuery({
    queryKey: queryKeys.teachers.students(teacherId),
    queryFn: async () => {
      const { data } = await httpClient.get(`${authConfig.teacherEndpoint}/${teacherId}/classrooms-and-students`);

      // Handle nested response structure: { data: [...] } or array directly
      let classrooms = data;
      if (data?.data) {
        classrooms = data.data;
        if (classrooms?.data) {
          classrooms = classrooms.data;
        }
      }

      return { classrooms: Array.isArray(classrooms) ? classrooms : [] };
    },
    enabled: !!teacherId,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useImportTeachers = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file }: { file: string }) => {
      const { data } = await httpClient.post(`${authConfig.teacherEndpoint}/upload`, { file });
      return data as TeacherImportResult;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers.all });
    },
  });
};
