'use client';

// ** Types Imports
import { Card, CardHeader, Typography } from '@mui/material';
// ** React Imports
import { useMemo, useState } from 'react';

import Grid from '@mui/material/Grid';
import Spinner from '@/@core/components/spinner';
import { useDailyReportAdmin } from '@/views/apps/admin/reports/hooks/useDailyReportAdmin';
import { getSchoolWeekRange } from '@/views/apps/admin/reports/report-date.utils';
import TableCollapsible from '@/views/apps/admin/reports/activity-check-in/TableCollapsible';
import TableHeaderWeekly from '@/views/apps/admin/reports/check-in/TableHeaderWeekly';
import { useActivityCheckInStore } from '@/store/index';
import { formatLongDateThai } from '@/utils/datetime';
import {
  ADMIN_ACTIVITY_TYPES,
  exportAdminActivityCheckInReport,
  getActivityTypeLabel,
} from '@/views/apps/admin/reports/activity-check-in/report-utils';

const AdminActivityCheckInWeeklyReportPage = () => {
  // ** Store Vars
  const findDailyReportAdmin = useActivityCheckInStore((state) => state.findDailyReportAdmin);

  // ** State
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [activityType, setActivityType] = useState<string>('CLUB');

  const activityTypeLabel = getActivityTypeLabel(activityType);

  const params = useMemo(() => ({ ...getSchoolWeekRange(selectedDate), activityType }), [activityType, selectedDate]);
  const { value, loading } = useDailyReportAdmin(findDailyReportAdmin, params);

  const handleSelectedDate = (date: Date | null) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  const handleActivityTypeChange = (event: any) => {
    setActivityType(event.target.value);
  };

  const handleExportExcel = async () => {
    await exportAdminActivityCheckInReport({
      report: value,
      activityType,
      reportTitle: 'รายงานสถิติการเข้าร่วมกิจกรรมของนักเรียน',
      periodLabel: `สัปดาห์ที่ ${formatLongDateThai(params.startDate)} - ${formatLongDateThai(params.endDate)}`,
      filePrefix: 'admin_activity_checkin_weekly',
    });
  };

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title={`รายงานสถิติการเข้าร่วม${activityTypeLabel}ของนักเรียน`}
            subheader={`ประจำสัปดาห์ที่ ${formatLongDateThai(params.startDate)} ถึง ${formatLongDateThai(params.endDate)}`}
            action={
              value?.students === undefined ? null : (
                <Typography variant='body2'>นักเรียนทั้งหมด {value.students.toLocaleString()} คน</Typography>
              )
            }
          />
        </Card>
      </Grid>
      <Grid size={12}>
        <Card>
          <TableHeaderWeekly
            selectedDate={selectedDate}
            handleSelectedDate={handleSelectedDate}
            activityType={activityType}
            handleActivityTypeChange={handleActivityTypeChange}
            activityTypes={ADMIN_ACTIVITY_TYPES}
            onExport={handleExportExcel}
            isExportDisabled={loading || !(value.checkIn?.length ?? 0)}
          />
          {loading ? <Spinner /> : <TableCollapsible totalLabel='รวม (วันเรียน)' values={value.checkIn ?? []} />}
        </Card>
      </Grid>
    </Grid>
  );
};

export default AdminActivityCheckInWeeklyReportPage;
