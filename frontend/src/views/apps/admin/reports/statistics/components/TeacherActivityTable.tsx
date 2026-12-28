'use client';

import { useMemo, useState, type ChangeEvent } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';

import { AppTextField } from '@/@core/components/form';
import type { TeacherActivityDetail } from '@/hooks/queries/useStatistics';

import { formatThaiDateTime } from '../statistics-format.utils';

interface TeacherActivityTableProps {
  teachers: TeacherActivityDetail[];
}

const TeacherActivityTable = ({ teachers }: TeacherActivityTableProps) => {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [program, setProgram] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const departments = useMemo(
    () => Array.from(new Set(teachers.map((teacher) => teacher.department).filter(Boolean) as string[])).sort(),
    [teachers],
  );
  const programs = useMemo(
    () => Array.from(new Set(teachers.map((teacher) => teacher.program).filter(Boolean) as string[])).sort(),
    [teachers],
  );

  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      const matchesSearch =
        search.trim() === '' ||
        teacher.teacherId.toLowerCase().includes(search.toLowerCase()) ||
        teacher.teacherName.toLowerCase().includes(search.toLowerCase());
      const matchesDepartment = department === 'all' || teacher.department === department;
      const matchesProgram = program === 'all' || teacher.program === program;
      const matchesStatus =
        status === 'all' || (status === 'active' && teacher.isActive) || (status === 'inactive' && !teacher.isActive);

      return matchesSearch && matchesDepartment && matchesProgram && matchesStatus;
    });
  }, [department, program, search, status, teachers]);

  const currentRows = useMemo(
    () => filteredTeachers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filteredTeachers, page, rowsPerPage],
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
      <CardHeader title='กิจกรรมการใช้งานของครู' />
      <CardContent sx={{ pt: 0 }}>
        <Grid container spacing={2} sx={{ mb: 2.5 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <AppTextField
              id='teacher-activity-search-input'
              label='ค้นหาครู'
              placeholder='รหัสหรือชื่อครู'
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size='small'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 2.66 }}>
            <AppTextField select id='teacher-activity-department-select' label='แผนก' value={department} onChange={(event) => setDepartment(event.target.value)} size='small'>
              <MenuItem value='all'>ทุกแผนก</MenuItem>
              {departments.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </AppTextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 2.66 }}>
            <AppTextField select id='teacher-activity-program-select' label='สาขา' value={program} onChange={(event) => setProgram(event.target.value)} size='small'>
              <MenuItem value='all'>ทุกสาขา</MenuItem>
              {programs.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </AppTextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 2.66 }}>
            <AppTextField select id='teacher-activity-status-select' label='สถานะ' value={status} onChange={(event) => setStatus(event.target.value)} size='small'>
              <MenuItem value='all'>ทั้งหมด</MenuItem>
              <MenuItem value='active'>มีการใช้งาน</MenuItem>
              <MenuItem value='inactive'>ยังไม่ใช้งาน</MenuItem>
            </AppTextField>
          </Grid>
        </Grid>

        <TableContainer>
          <Table sx={{ minWidth: 980 }}>
            <TableHead>
              <TableRow>
                <TableCell>ครู</TableCell>
                <TableCell>แผนกและสาขา</TableCell>
                <TableCell align='center'>จำนวนครั้ง</TableCell>
                <TableCell align='center'>เช็คชื่อล่าสุด</TableCell>
                <TableCell align='center'>สถานะ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {currentRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align='center' sx={{ py: 8 }}>
                    <Typography
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      ไม่พบกิจกรรมของครูตามเงื่อนไขที่เลือก
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                currentRows.map((teacher) => (
                  <TableRow key={teacher.teacherDbId} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 500 }}>{teacher.teacherName}</Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {teacher.teacherId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography>{teacher.department || 'ไม่ระบุแผนก'}</Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {teacher.program || 'ไม่ระบุสาขา'}
                      </Typography>
                    </TableCell>
                    <TableCell align='center'>
                      <Typography>{teacher.checkInCount.toLocaleString()}</Typography>
                    </TableCell>
                    <TableCell align='center'>
                      <Typography>{formatThaiDateTime(teacher.lastCheckInDate)}</Typography>
                    </TableCell>
                    <TableCell align='center'>
                      {teacher.isActive ? (
                        <Chip label='มีการใช้งาน' color='success' size='small' />
                      ) : (
                        <Chip label='ยังไม่ใช้งาน' color='warning' size='small' />
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={filteredTeachers.length === 0 ? [] : [10, 25, 50]}
          component='div'
          count={filteredTeachers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage={filteredTeachers.length === 0 ? '' : 'แสดง'}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} จาก ${count}`}
          sx={{ mt: 1 }}
        />
      </CardContent>
    </Card>
  );
};

export default TeacherActivityTable;
