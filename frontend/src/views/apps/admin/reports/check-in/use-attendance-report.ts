import { useMemo, useState } from 'react';

import { useActivityCheckInStore, useReportCheckInStore } from '@/store/index';
import { useDailyReportAdmin } from '../hooks/useDailyReportAdmin';
import { getStatuses } from './report-config';
import { buildReportView, getReportRooms, type ReportFilters } from './report-model';
import { PERIODS, type ReportPeriod } from './report-period';
import { useReportOutput } from './use-report-output';
import { useReportPreference } from './use-report-preference';

const NO_SELECTION: string[] = [];

const useReportFilters = (prefix: string) => {
  const [status, setStatus] = useReportPreference<string>(prefix + 'status', '');
  const [sort, setSort] = useReportPreference<string>(prefix + 'sort', 'name');
  const [search, setSearch] = useReportPreference<string>(prefix + 'search', '');
  const [isPendingOnly, setIsPendingOnly] = useReportPreference<boolean>(prefix + 'isPendingOnly', false);
  const [departments, setDepartments] = useReportPreference<string[]>(prefix + 'departments', NO_SELECTION);
  const [years, setYears] = useReportPreference<string[]>(prefix + 'years', NO_SELECTION);
  const [expanded, setExpanded] = useReportPreference<string[] | null>(prefix + 'expanded', null);
  const filters: ReportFilters = { status, sort, search, isPendingOnly, departments, years, expanded };

  /** เปลี่ยนตัวกรองแล้วให้ระบบเลือกกลุ่มที่ควรเปิดใหม่ */
  const withCollapse =
    <T>(set: (value: T) => void) =>
    (value: T): void => {
      set(value);
      setExpanded(null);
    };

  return {
    filters,
    setSort,
    setExpanded,
    setSearch: withCollapse(setSearch),
    setYears: withCollapse(setYears),
    setDepartments: withCollapse(setDepartments),
    toggleStatus: withCollapse((key: string) => {
      setStatus(status === key ? '' : key);
      setIsPendingOnly(false);
    }),
    togglePending: () => {
      setStatus('');
      setIsPendingOnly(!isPendingOnly);
      setExpanded(null);
    },
    reset: () => {
      setStatus('');
      setSort('name');
      setSearch('');
      setYears(NO_SELECTION);
      setDepartments(NO_SELECTION);
      setIsPendingOnly(false);
      setExpanded(null);
    },
  };
};

/** ข้อมูลและคำสั่งทั้งหมดของหน้ารายงาน admin หนึ่งหน้า */
export const useAttendanceReport = (period: ReportPeriod, isActivity: boolean) => {
  const prefix = 'report-v2:' + (isActivity ? 'activity' : 'attendance') + ':' + period + ':';
  const { filters, ...filterActions } = useReportFilters(prefix);
  const [showPercent, setShowPercent] = useReportPreference<boolean>(prefix + 'showPercent', false);
  const [savedActivityType, setActivityType] = useReportPreference<string>(prefix + 'activityType', 'CLUB');
  const activityType = isActivity ? savedActivityType : undefined;
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => new Date());

  const findAttendance = useReportCheckInStore((state) => state.findDailyReportAdmin);
  const findActivity = useActivityCheckInStore((state) => state.findDailyReportAdmin);
  const params = useMemo(() => {
    if (!selectedDate) return null;
    const range = PERIODS[period].range(selectedDate);
    return activityType ? { ...range, activityType } : range;
  }, [period, selectedDate, activityType]);
  const { value, loading, updatedAt } = useDailyReportAdmin(isActivity ? findActivity : findAttendance, params);

  const statuses = getStatuses(isActivity);
  const rooms = getReportRooms(value.checkIn);
  const view = buildReportView(rooms, filters, statuses);
  const periodLabel = selectedDate ? PERIODS[period].label(selectedDate) : '';
  const output = useReportOutput({ value, view, statuses, period, periodLabel, activityType });

  return {
    period,
    isActivity,
    unit: PERIODS[period].unit,
    statuses,
    activityType,
    selectedDate,
    setSelectedDate,
    params,
    periodLabel,
    value,
    loading,
    updatedAt,
    rooms,
    view,
    filters,
    showPercent,
    output,
    ...filterActions,
    setActivityType: (type: string): void => {
      setActivityType(type);
      filterActions.setExpanded(null);
    },
    refresh: () => setSelectedDate((current) => current && new Date(current)),
    togglePercent: () => setShowPercent(!showPercent),
    toggleAll: () => filterActions.setExpanded(view.allOpen ? [] : view.levels),
    toggleLevel: (key: string): void => {
      const open = [...view.openLevels];
      filterActions.setExpanded(view.openLevels.has(key) ? open.filter((item) => item !== key) : [...open, key]);
    },
  };
};

export type AttendanceReportState = ReturnType<typeof useAttendanceReport>;
