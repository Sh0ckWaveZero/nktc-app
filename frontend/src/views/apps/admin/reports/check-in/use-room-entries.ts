import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';

export interface Entry {
  key: string;
  studentId?: string;
  avatar?: string | null;
  firstName?: string;
  lastName?: string;
  code: string;
  name: string;
  date: string;
}

export interface RoomEntriesQuery {
  classroomId: string;
  status: string;
  activityType?: string;
  startDate: Date;
  endDate: Date;
}

/** รายชื่อของห้องตามสถานะ โหลดใหม่ทุกครั้งที่เปิด */
export const useRoomEntries = ({ classroomId, status, activityType, startDate, endDate }: RoomEntriesQuery) => {
  const params = {
    classroomId,
    status,
    startDate: format(startDate, 'yyyy-MM-dd'),
    endDate: format(endDate, 'yyyy-MM-dd'),
    ...(activityType ? { activityType } : {}),
  };
  const query = useQuery({
    queryKey: ['admin-report-entries', params],
    retry: false,
    gcTime: 0,
    queryFn: async ({ signal }): Promise<Entry[]> => {
      const [{ default: httpClient }, { authConfig }] = await Promise.all([
        import('@/@core/utils/http'),
        import('@/configs/auth'),
      ]);
      const result = await httpClient.get(authConfig.reportCheckInEndpoint + '/room-entries', { params, signal });
      if (!Array.isArray(result.data)) throw new Error('Invalid entries');
      // นักเรียนที่ถูกลบจากทะเบียนไม่มีรหัส จึงใช้ลำดับตอนโหลดแยกแต่ละรายการ
      return result.data.map((entry: Omit<Entry, 'key'>, order: number) => ({
        ...entry,
        key: entry.date + ':' + order,
      }));
    },
  });
  return { ...query, entries: query.data ?? [], isRange: params.startDate !== params.endDate };
};
