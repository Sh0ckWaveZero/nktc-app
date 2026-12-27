'use client';

import PageHeader from '@/@core/components/page-header';
// ** Types Imports
import { Card, CardHeader, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Spinner from '@/@core/components/spinner';
import { useDailyReportAdmin } from '@/views/apps/admin/reports/hooks/useDailyReportAdmin';
import { getSchoolWeekRange } from '@/views/apps/admin/reports/report-date.utils';
import TableCollapsible from '@/views/apps/admin/reports/check-in/TableCollapsible';
import TableHeaderWeekly from '@/views/apps/admin/reports/check-in/TableHeaderWeekly';
import { isEmpty } from '@/@core/utils/utils';
import { useReportCheckInStore } from '@/store/index';
import { formatLongDateThai } from '@/utils/datetime';
import { ChartBar } from '@/@core/components/icon/lucide';

const AdminCheckInWeeklyReportPage = () => {
  // ** Store Vars
  const findDailyReportAdmin = useReportCheckInStore((state) => state.findDailyReportAdmin);

  // ** State
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const params = useMemo(() => getSchoolWeekRange(selectedDate), [selectedDate]);
  const { value } = useDailyReportAdmin(findDailyReportAdmin, params);

  const handleSelectedDate = (date: Date | null) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12}>
        <PageHeader
          icon={<ChartBar />}
          color='info'
          title='รายงานสถิติการมาเรียนของนักเรียน'
          facts={[
            `ประจำสัปดาห์ที่ ${formatLongDateThai(params.startDate)} ถึง ${formatLongDateThai(params.endDate)}`,
            value?.students !== undefined && `นักเรียนทั้งหมด ${value.students.toLocaleString('th-TH')} คน`,
          ]}
        />
      </Grid>
      <Grid size={12}>
        <Card>
          <TableHeaderWeekly selectedDate={selectedDate} handleSelectedDate={handleSelectedDate} />
          {value instanceof Error ? (
            <Typography color='text.secondary' sx={{ p: 6, textAlign: 'center' }}>
              โหลดข้อมูลการเช็คชื่อไม่สำเร็จ กรุณาเลือกวันที่อีกครั้ง
            </Typography>
          ) : !value.checkIn ? (
            <Spinner />
          ) : isEmpty(value.checkIn) ? (
            <Typography color='text.secondary' sx={{ p: 6, textAlign: 'center' }}>
              ไม่มีข้อมูลการเช็คชื่อในช่วงที่เลือก
            </Typography>
          ) : (
            <TableCollapsible totalLabel='รวม (วันเรียน)' values={value.checkIn} />
          )}
        </Card>
      </Grid>
    </Grid>
  );
};

export default AdminCheckInWeeklyReportPage;
