import { createWithEqualityFn } from 'zustand/traditional';

// ** Config
import { authConfig } from '@/configs/auth';
import httpClient from '@/@core/utils/http';

interface UserState {
  reportCheckIn: any;
  reportCheckInLoading: boolean;
  hasReportCheckInErrors: boolean;
  getReportCheckIn: (param: any) => any;
  addReportCheckIn: (data: any) => any;
  updateReportCheckIn: (data: string) => any;
  findDailyReport: (param: any) => any;
  findSummaryReport: (param: any) => any;
  removeReportCheckIn: (id: string) => any;
  findDailyReportAdmin: (param: any) => any;
  findStudentWeeklyReport: (param: any) => any;
}

export const useReportCheckInStore = createWithEqualityFn<UserState>()((set) => ({
  reportCheckIn: null,
  reportCheckInLoading: false,
  hasReportCheckInErrors: false,
  getReportCheckIn: async (param: any) => {
    try {
      const dateParam = param.date ? `?date=${param.date}` : '';
      const { data } = await httpClient.get(
        `${authConfig.reportCheckInEndpoint}/teacher/${param.teacher}/classroom/${param.classroom}${dateParam}`,
      );
      return await data;
    } catch (err) {
      return err;
    }
  },
  addReportCheckIn: async (data: any) => {
    set({ reportCheckInLoading: true });
    try {
      const response = await httpClient.post(authConfig.reportCheckInEndpoint as string, data);
      set({ reportCheckIn: response.data, reportCheckInLoading: false, hasReportCheckInErrors: false });
    } catch (err) {
      set({ reportCheckInLoading: false, hasReportCheckInErrors: true });
      throw err;
    }
  },
  updateReportCheckIn: async (data: any) => {
    set({ reportCheckInLoading: true });
    try {
      const response = await httpClient.patch(`${authConfig.reportCheckInEndpoint}/${data.id}/daily-report`, data);
      set({ reportCheckInLoading: false, hasReportCheckInErrors: false });
      return response.data;
    } catch (err) {
      set({ reportCheckInLoading: false, hasReportCheckInErrors: true });
      throw err;
    }
  },
  findDailyReport: async (param: any) => {
    const { data } = await httpClient.get(
      `${authConfig.reportCheckInEndpoint}/teacher/${param.teacherId}/classroom/${param.classroomId}/start-date/${param.startDate}/daily-report`,
    );
    return data;
  },
  findSummaryReport: async (param: any) => {
    const { data } = await httpClient.get(
      `${authConfig.reportCheckInEndpoint}/teacher/${param.teacherId}/classroom/${param.classroomId}/summary-report`,
    );
    return data;
  },
  removeReportCheckIn: async (id: string) => {
    const { data } = await httpClient.delete(`${authConfig.reportCheckInEndpoint}/${id}`);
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
      const { data } = await httpClient.get(
        `${authConfig.reportCheckInEndpoint}/start-date/${toISODate(param.startDate)}/end-date/${toISODate(param.endDate)}/admin-daily-report`,
      );
      return await data;
    } catch (err) {
      return err;
    }
  },
  findStudentWeeklyReport: async (param: any) => {
    try {
      const { data } = await httpClient.get(
        `${authConfig.reportCheckInEndpoint}/student/${param.studentId}/classroom/${param.classroomId}/start-date/${param.start}/end-date/${param.end}/weekly-report`,
      );
      return await data;
    } catch (err) {
      return err;
    }
  },
}));
