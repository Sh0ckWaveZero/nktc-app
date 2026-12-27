'use client';

import { Card, CardHeader, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import Grid from '@mui/material/Grid';
import { ReportCheckIn } from '@/types/apps/reportCheckIn';
import Spinner from '@/@core/components/spinner';
import TableCollapsible from '@/views/apps/admin/reports/activity-check-in/TableCollapsible';
import TableHeader from '@/views/apps/admin/reports/check-in/TableHeader';
import { shallow } from 'zustand/shallow';
import { useActivityCheckInStore } from '@/store/index';
import { formatFullDateThai } from '@/utils/datetime';
import {
  ADMIN_ACTIVITY_TYPES,
  exportAdminActivityCheckInReport,
  getActivityTypeLabel,
} from '@/views/apps/admin/reports/activity-check-in/report-utils';

const AdminActivityCheckInDailyReportPage = () => {
  // ** Store Vars
  const { findDailyReportAdmin }: any = useActivityCheckInStore(
    (state) => ({
      findDailyReportAdmin: state.findDailyReportAdmin,
    }),
    shallow,
  );

  // ** State
  const [value, setValue] = useState<ReportCheckIn>({} as ReportCheckIn);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [activityType, setActivityType] = useState<string>('CLUB');
  const [loading, setLoading] = useState<boolean>(true);

  const activityTypeLabel = getActivityTypeLabel(activityType);

  useEffect(() => {
    if (!selectedDate) return;

    setLoading(true);
    (async () => {
      const res = await findDailyReportAdmin({
        startDate: selectedDate,
        endDate: selectedDate,
        activityType,
      });
      setValue(res ?? {});
      setLoading(false);
    })();
  }, [activityType, selectedDate]);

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
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title={`รายงานสถิติการเข้าร่วม${activityTypeLabel}ของนักเรียน`}
            subheader={selectedDate ? `ประจำ${formatFullDateThai(selectedDate)}` : ''}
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
