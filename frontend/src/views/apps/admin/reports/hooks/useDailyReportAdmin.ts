import { useEffect, useState } from 'react';

import type { ReportCheckIn } from '@/types/apps/reportCheckIn';

interface DailyReportAdminParams {
  startDate: Date;
  endDate: Date;
  activityType?: string;
}

type FindDailyReportAdmin = (params: DailyReportAdminParams) => Promise<ReportCheckIn>;

interface LoadedReport {
  updatedAt?: Date;
  params: DailyReportAdminParams | null;
  value: ReportCheckIn;
}

/**
 * Loads the admin report for `params`, keeping the previous report until the new one arrives.
 * `params` must be memoized: a new object starts a new request. `null` skips loading.
 */
export const useDailyReportAdmin = (
  findDailyReportAdmin: FindDailyReportAdmin,
  params: DailyReportAdminParams | null,
) => {
  const [report, setReport] = useState<LoadedReport>({ params: null, value: {} as ReportCheckIn });

  useEffect(() => {
    if (!params) return;

    let ignore = false;

    const loadReport = async () => {
      const value = await findDailyReportAdmin(params);
      if (ignore) return;
      setReport({ params, updatedAt:new Date(), value: value ?? ({} as ReportCheckIn) });
    };

    void loadReport();

    return () => {
      ignore = true;
    };
  }, [findDailyReportAdmin, params]);

  return { updatedAt: report.updatedAt, value: report.value, loading: params !== null && report.params !== params };
};
