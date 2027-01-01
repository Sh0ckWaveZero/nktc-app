import { useState } from 'react';

import { exportAdminCheckInReport, getActivityTypeLabel } from '../activity-check-in/report-utils';
import type { ReportCheckIn } from '@/types/apps/reportCheckIn';
import { printReport } from './print-report';
import type { ReportStatuses } from './report-config';
import type { ReportView } from './report-model';
import { PERIODS, type ReportPeriod } from './report-period';

interface ReportOutputOptions {
  value: ReportCheckIn;
  view: ReportView;
  statuses: ReportStatuses;
  period: ReportPeriod;
  periodLabel: string;
  activityType?: string;
}

const useTask = (task: () => Promise<void>) => {
  const [isRunning, setIsRunning] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const run = async (): Promise<void> => {
    if (isRunning) return;
    setIsRunning(true);
    setHasFailed(false);
    try {
      await task();
    } catch {
      setHasFailed(true);
    } finally {
      setIsRunning(false);
    }
  };
  return { run, isRunning, hasFailed, dismiss: () => setHasFailed(false) };
};

const loadCollegeName = async (): Promise<string> => {
  const [{ default: http }, { authConfig }] = await Promise.all([
    import('@/@core/utils/http'),
    import('@/configs/auth'),
  ]);
  const result = await http.get(authConfig.systemSettingsEndpoint || '/api/system-settings');
  return result.data?.data?.collegeName || result.data?.collegeName || 'วิทยาลัย';
};

/** พิมพ์ A4 และส่งออก Excel จากห้องที่แสดงอยู่ */
export const useReportOutput = ({ value, view, statuses, period, periodLabel, activityType }: ReportOutputOptions) => {
  const { title: periodTitle, unit } = PERIODS[period];
  const print = useTask(async () => {
    const college = await loadCollegeName();
    printReport({
      college,
      rows: view.summaryRooms,
      statuses,
      title: (activityType ? 'รายงานการเข้าร่วม' + getActivityTypeLabel(activityType) : 'รายงานการมาเรียน') + periodTitle,
      periodLabel,
      scope: view.scopeLabel,
      unit,
    });
  });
  const excel = useTask(async () => {
    await exportAdminCheckInReport({
      report: { ...value, checkIn: view.summaryRooms },
      activityType,
      statuses,
      unit,
      reportTitle: activityType ? 'รายงานสถิติการเข้าร่วมกิจกรรมของนักเรียน' : 'รายงานการมาเรียน' + periodTitle,
      periodLabel,
      filePrefix: (activityType ? 'admin_activity_checkin_' : 'admin_checkin_') + period,
      scopeLabel: view.scopeLabel,
    });
  });
  return { print, excel };
};
