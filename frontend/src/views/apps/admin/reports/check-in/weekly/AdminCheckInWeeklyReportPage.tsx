'use client';

// ** Types Imports
import { Card, CardHeader, Typography } from '@mui/material';
// ** React Imports
import { useEffect, useState } from 'react';
import { startOfWeek, endOfWeek, addDays, subDays } from 'date-fns';

import Grid from '@mui/material/Grid';
import { ReportCheckIn } from '@/types/apps/reportCheckIn';
import Spinner from '@/@core/components/spinner';
import TableCollapsible from '@/views/apps/admin/reports/check-in/TableCollapsible';
import TableHeaderWeekly from '@/views/apps/admin/reports/check-in/TableHeaderWeekly';
import { isEmpty } from '@/@core/utils/utils';
import { shallow } from 'zustand/shallow';
import { useReportCheckInStore } from '@/store/index';
import { formatLongDateThai } from '@/utils/datetime';

const AdminCheckInWeeklyReportPage = () => {
  // ** Store Vars
  const { findDailyReportAdmin }: any = useReportCheckInStore(
    (state) => ({
      findDailyReportAdmin: state.findDailyReportAdmin,
    }),
    shallow,
  );

  // ** State
  const [value, setValue] = useState<ReportCheckIn>({} as ReportCheckIn);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [startOfWeekDate, setStartOfWeekDate] = useState<Date>(
    addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), 0),
  );
  const [endOfWeekDate, setEndOfWeekDate] = useState<Date>(addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), 4));

  useEffect(() => {
    const fetch = async () => {
      const start = addDays(startOfWeek(selectedDate, { weekStartsOn: 1 }), 0);
      setStartOfWeekDate(start);
      const end = addDays(start, 4); // Friday
      setEndOfWeekDate(end);
      await findDailyReportAdmin({ startDate: start, endDate: end }).then(async (res: any) => {
        setValue(await res);
      });
    };
    fetch();
  }, [selectedDate]);

  const handleSelectedDate = (date: Date | null) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title='รายงานสถิติการมาเรียนของนักเรียน'
            subheader={`ประจำสัปดาห์ที่ ${formatLongDateThai(startOfWeekDate)} ถึง ${formatLongDateThai(endOfWeekDate)}`}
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
