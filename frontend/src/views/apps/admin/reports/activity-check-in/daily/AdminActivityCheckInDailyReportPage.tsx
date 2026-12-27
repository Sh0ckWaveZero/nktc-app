'use client';

import PageHeader from '@/@core/components/page-header';
import { Card, CardHeader, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Spinner from '@/@core/components/spinner';
import { useDailyReportAdmin } from '@/views/apps/admin/reports/hooks/useDailyReportAdmin';
import TableCollapsible from '@/views/apps/admin/reports/activity-check-in/TableCollapsible';
import TableHeader from '@/views/apps/admin/reports/check-in/TableHeader';
import { useActivityCheckInStore } from '@/store/index';
import { formatFullDateThai } from '@/utils/datetime';
import {
  ADMIN_ACTIVITY_TYPES,
  exportAdminActivityCheckInReport,
  getActivityTypeLabel,
} from '@/views/apps/admin/reports/activity-check-in/report-utils';
import { ChartBar } from '@/@core/components/icon/lucide';

const AdminActivityCheckInDailyReportPage = () => {
  // ** Store Vars
  const findDailyReportAdmin = useActivityCheckInStore((state) => state.findDailyReportAdmin);

  // ** State
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [activityType, setActivityType] = useState<string>('CLUB');

  const activityTypeLabel = getActivityTypeLabel(activityType);

  const params = useMemo(
    () => (selectedDate ? { startDate: selectedDate, endDate: selectedDate, activityType } : null),
    [activityType, selectedDate],
  );
  const { value, loading } = useDailyReportAdmin(findDailyReportAdmin, params);

  const handleSelectedDate = (date: Date | null) => {
    setSelectedDate(date);
  };

  const handleActivityTypeChange = (event: any) => {
    setActivityType(event.target.value);
  };

  const handleExportExcel = async () => {
    if (!selectedDate) {
      return;
    }

    await exportAdminActivityCheckInReport({
      report: value,
      activityType,
      reportTitle: 'รายงานสถิติการเข้าร่วมกิจกรรมของนักเรียน',
      periodLabel: formatFullDateThai(selectedDate),
      filePrefix: 'admin_activity_checkin_daily',
    });
  };

  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12}>
        <PageHeader
          icon={<ChartBar />}
          color='info'
          title={`รายงานสถิติการเข้าร่วม${activityTypeLabel}ของนักเรียน`}
          facts={[
            selectedDate ? `ประจำ${formatFullDateThai(selectedDate)}` : '',
            value?.students !== undefined && `นักเรียนทั้งหมด ${value.students.toLocaleString('th-TH')} คน`,
          ]}
        />
      </Grid>
      <Grid size={12}>
        <Card>
          <TableHeader
            selectedDate={selectedDate}
            handleSelectedDate={handleSelectedDate}
            activityType={activityType}
            handleActivityTypeChange={handleActivityTypeChange}
            activityTypes={ADMIN_ACTIVITY_TYPES}
            onExport={handleExportExcel}
            isExportDisabled={loading || !(value.checkIn?.length ?? 0)}
          />
          {loading ? <Spinner /> : <TableCollapsible values={value.checkIn ?? []} />}
        </Card>
      </Grid>
    </Grid>
  );
};

export default AdminActivityCheckInDailyReportPage;
