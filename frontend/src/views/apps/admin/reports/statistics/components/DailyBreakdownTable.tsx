'use client';

import { useMemo, useState, type ChangeEvent } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';

import type { DailyBreakdownDatum } from '@/hooks/queries/useStatistics';

const formatThaiShortDate = (value: string) =>
  new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
  }).format(new Date(value));

const formatThaiWeekday = (value: string) =>
  new Intl.DateTimeFormat('th-TH', {
    weekday: 'long',
  }).format(new Date(value));

const FOLLOW_UP_BELOW_RATE = 75;

interface DailyBreakdownTableProps {
  dailyData: DailyBreakdownDatum[];
}

const DailyBreakdownTable = ({ dailyData }: DailyBreakdownTableProps) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const currentRows = useMemo(
    () => dailyData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [dailyData, page, rowsPerPage],
  );

  const handleChangePage = (_event: unknown, nextPage: number) => {
    setPage(nextPage);
  };

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  };

  return (
    <Card>
      <CardHeader title='สถิติรายวัน' />
      <CardContent sx={{ pt: 0 }}>
        <TableContainer>
          <Table sx={{ minWidth: 980 }}>
            <TableHead>
              <TableRow>
                <TableCell>วันที่</TableCell>
                <TableCell align='center'>มาเข้าแถว</TableCell>
                <TableCell align='center'>ขาด</TableCell>
                <TableCell align='center'>สาย</TableCell>
                <TableCell align='center'>ลา</TableCell>
                <TableCell align='center'>ฝึกงาน</TableCell>
                <TableCell align='center'>เช็คชื่อรวม</TableCell>
                <TableCell align='center'>อัตราเข้าแถว</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {currentRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align='center' sx={{ py: 8 }}>
                    <Typography
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      ไม่พบข้อมูลรายวันในช่วงวันที่นี้
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                currentRows.map((row) => (
                  <TableRow key={row.date} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 500 }}>{formatThaiShortDate(row.date)}</Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {formatThaiWeekday(row.date)}
                      </Typography>
                    </TableCell>
                    <TableCell align='center'>{row.present.toLocaleString()}</TableCell>
                    <TableCell align='center'>{row.absent.toLocaleString()}</TableCell>
                    <TableCell align='center'>{row.late.toLocaleString()}</TableCell>
                    <TableCell align='center'>{row.leave.toLocaleString()}</TableCell>
                    <TableCell align='center'>{row.internship.toLocaleString()}</TableCell>
                    <TableCell align='center'>
                      {row.checkedRecords.toLocaleString()} จาก {row.totalStudents.toLocaleString()} คน
                    </TableCell>
                    <TableCell align='center'>
                      <Stack direction='row' spacing={2} sx={{ alignItems: 'center', justifyContent: 'center' }}>
                        <span>{row.attendanceRate.toFixed(2)}%</span>
                        {row.attendanceRate < FOLLOW_UP_BELOW_RATE ? (
                          <Chip label='ต้องติดตาม' color='error' size='small' sx={{ color: 'common.black' }} />
                        ) : null}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={dailyData.length === 0 ? [] : [10, 25, 50]}
          component='div'
          count={dailyData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage={dailyData.length === 0 ? '' : 'แสดง'}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} จาก ${count}`}
          sx={{ mt: 1 }}
        />
      </CardContent>
    </Card>
  );
};

export default DailyBreakdownTable;
