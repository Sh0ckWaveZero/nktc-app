'use client';

import { Card, CardHeader, Typography } from '@mui/material';
// ** React Imports
import { useMemo, useState } from 'react';

import Grid from '@mui/material/Grid';
import Spinner from '@/@core/components/spinner';
import { useDailyReportAdmin } from '@/views/apps/admin/reports/hooks/useDailyReportAdmin';
import TableCollapsible from '@/views/apps/admin/reports/check-in/TableCollapsible';
// ** Types Imports
import TableHeader from '@/views/apps/admin/reports/check-in/TableHeader';
import { isEmpty } from '@/@core/utils/utils';
import { useReportCheckInStore } from '@/store/index';
import { formatFullDateThai } from '@/utils/datetime';

const AdminCheckInDailyReportPage = () => {
  // ** Store Vars
  const findDailyReportAdmin = useReportCheckInStore((state) => state.findDailyReportAdmin);

  // ** State
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const params = useMemo(
    () => (selectedDate ? { startDate: selectedDate, endDate: selectedDate } : null),
    [selectedDate],
  );
  const { value } = useDailyReportAdmin(findDailyReportAdmin, params);

  const handleSelectedDate = (date: Date | null) => {
    setSelectedDate(date);
  };

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title='รายงานสถิติการมาเรียนของนักเรียน'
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
          <TableHeader selectedDate={selectedDate} handleSelectedDate={handleSelectedDate} />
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
            <TableCollapsible values={value.checkIn} />
          )}
        </Card>
      </Grid>
    </Grid>
  );
};

export default AdminCheckInDailyReportPage;
