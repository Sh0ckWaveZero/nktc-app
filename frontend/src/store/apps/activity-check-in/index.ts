import { createWithEqualityFn } from 'zustand/traditional';

// ** Config
import { authConfig } from '@/configs/auth';
import httpClient from '@/@core/utils/http';

interface UserState {
  activityCheckIn: any;
  activityCheckInLoading: boolean;
  activityCheckInErrors: boolean;
  getActivityCheckIn: (param: any) => any;
  addActivityCheckIn: (data: any) => any;
  updateActivityCheckIn: (data: string) => any;
  findDailyReport: (param: any) => any;
  findSummaryReport: (param: any) => any;
  removeActivityCheckIn: (id: string) => any;
  findDailyReportAdmin: (param: any) => any;
}

export const useActivityCheckInStore = createWithEqualityFn<UserState>()((set) => ({
  activityCheckIn: null,
  activityCheckInLoading: false,
  activityCheckInErrors: false,
  getActivityCheckIn: async (param: any) => {
    try {
      const dateParam = param.date ? `?date=${param.date}` : '';
      const { data } = await httpClient.get(
        `${authConfig.activityCheckInEndpoint}/teacher/${param.teacher}/classroom/${param.classroom}${dateParam}`,
      );
      return await data;
    } catch (err) {
      return err;
    }
  },
  addActivityCheckIn: async (data: any) => {
    set({ activityCheckInLoading: true });
    try {
      const response = await httpClient.post(authConfig.activityCheckInEndpoint as string, data);
      set({ activityCheckIn: response.data, activityCheckInLoading: false, activityCheckInErrors: false });
    } catch (err) {
      set({ activityCheckInLoading: false, activityCheckInErrors: true });
      throw err;
    }
  },
  updateActivityCheckIn: async (data: any) => {
    set({ activityCheckInLoading: true });
    try {
      const response = await httpClient.patch(`${authConfig.activityCheckInEndpoint}/${data.id}/daily-report`, data);
      set({ activityCheckInLoading: false, activityCheckInErrors: false });
      return response.data;
    } catch (err) {
      set({ activityCheckInLoading: false, activityCheckInErrors: true });
      throw err;
    }
  },
  findDailyReport: async (param: any) => {
    const qs = new URLSearchParams();
    if (param.activityType) qs.set('activityType', param.activityType);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const { data } = await httpClient.get(
      `${authConfig.activityCheckInEndpoint}/teacher/${param.teacherId}/classroom/${param.classroomId}/start-date/${param.startDate}/daily-report${query}`,
    );
    return data;
  },
  findSummaryReport: async (param: any) => {
    const qs = new URLSearchParams();
    if (param.activityType) qs.set('activityType', param.activityType);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const { data } = await httpClient.get(
      `${authConfig.activityCheckInEndpoint}/teacher/${param.teacherId}/classroom/${param.classroomId}/summary-report${query}`,
    );
    return data;
  },
  removeActivityCheckIn: async (id: string) => {
    const { data } = await httpClient.delete(`${authConfig.activityCheckInEndpoint}/${id}`);
    return data;
  },
  findDailyReportAdmin: async (param: any) => {
    try {
      const toISODate = (d: Date | string) => {
        if (!(d instanceof Date)) return d;
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      };
      const qs = new URLSearchParams();
      if (param.activityType) qs.set('activityType', param.activityType);
      const query = qs.toString() ? `?${qs.toString()}` : '';
      const { data } = await httpClient.get(
        `${authConfig.activityCheckInEndpoint}/start-date/${toISODate(param.startDate)}/end-date/${toISODate(param.endDate)}/admin-daily-report${query}`,
      );
      return await data;
    } catch (err) {
      return err;
    }
  },
}));
