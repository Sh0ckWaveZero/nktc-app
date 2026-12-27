'use client';

import PageHeader from '@/@core/components/page-header';
import StatItem from '@/@core/components/stat-item';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import * as XLSX from 'xlsx';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { formatDateForAPI, formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { useDepartments, usePrograms, useTermStatistics } from '@/hooks/queries';
import DailyBreakdownTable from './components/DailyBreakdownTable';
import TeacherActivityTable from './components/TeacherActivityTable';
import { formatThaiDateTime } from './statistics-format.utils';
import { FaFileExcel, AccountGroup, CheckCircleOutline, CalendarCheck, ChartBar } from '@/@core/components/icon/lucide';

const DailyAttendanceChart = dynamic(() => import('./components/DailyAttendanceChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height={372} />,
});
const AttendanceChart = dynamic(() => import('./components/AttendanceChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height={328} />,
});
const TeacherUsageChart = dynamic(() => import('./components/TeacherUsageChart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height={328} />,
});

const ACADEMIC_YEAR_START_MONTH_INDEX = 4;

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null) {
    const response =
      'response' in error ? (error as { response?: { data?: { message?: unknown } } }).response : undefined;
    if (typeof response?.data?.message === 'string') {
      return response.data.message;
    }

    const errorMessage = 'message' in error ? (error as { message?: unknown }).message : undefined;
    if (typeof errorMessage === 'string') {
      return errorMessage;
    }
  }

  return 'เกิดข้อผิดพลาดในการโหลดข้อมูลสถิติ';
};

const getDefaultStatisticsStartDate = (): Date => {
  const today = new Date();
  const startYear = today.getMonth() >= ACADEMIC_YEAR_START_MONTH_INDEX ? today.getFullYear() : today.getFullYear() - 1;

  return new Date(startYear, ACADEMIC_YEAR_START_MONTH_INDEX, 1);
};

const StatisticsSkeleton = () => (
  <>
    <Grid size={12}>
      <Skeleton variant='rounded' height={56} />
    </Grid>
    <Grid size={{ xs: 12, xl: 8 }}>
      <Skeleton variant='rounded' sx={{ height: { xs: 410, xl: '100%' } }} />
    </Grid>
    <Grid size={{ xs: 12, xl: 4 }}>
      <Stack spacing={{ xs: 3, md: 4 }}>
        <Skeleton variant='rounded' height={365} />
        <Skeleton variant='rounded' height={365} />
      </Stack>
    </Grid>
    <Grid size={12}>
      <Skeleton variant='rounded' height={420} />
    </Grid>
  </>
);

const TermStatisticsPage = () => {
  const [termStartDate, setTermStartDate] = useState<Date | null>(() => getDefaultStatisticsStartDate());
  const [termEndDate, setTermEndDate] = useState<Date | null>(() => new Date());
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [programFilter, setProgramFilter] = useState<string>('all');

  const { data: departments = [] } = useDepartments();
  const { data: programs = [] } = usePrograms();

  const filteredPrograms = useMemo(() => {
    if (departmentFilter === 'all') {
      return programs;
    }

    return programs.filter((program) => program.departmentId === departmentFilter);
  }, [departmentFilter, programs]);

  useEffect(() => {
    if (programFilter === 'all') {
      return;
    }

    const isProgramAvailable = filteredPrograms.some((program) => program.id === programFilter);

    if (!isProgramAvailable) {
      setProgramFilter('all');
    }
  }, [filteredPrograms, programFilter]);

  const queryParams = useMemo(
    () => ({
      startDate: termStartDate ? formatDateForAPI(termStartDate) : '',
      endDate: termEndDate ? formatDateForAPI(termEndDate) : '',
      departmentId: departmentFilter,
      programId: programFilter,
    }),
    [departmentFilter, programFilter, termEndDate, termStartDate],
  );

  const { data: statistics, error, isLoading } = useTermStatistics(queryParams);

  const hasChartData = (statistics?.dailyBreakdown.length ?? 0) > 0;

  const handleExportExcel = () => {
    if (!statistics || !termStartDate || !termEndDate) {
      return;
    }

    const workbook = XLSX.utils.book_new();
    const { summary, studentCheckInStats, teacherUsageStats, dailyBreakdown } = statistics;

    const summarySheetData = [
      ['สถิติการใช้งานระบบตามเทอม'],
      [`ข้อมูลตั้งแต่ ${formatThaiDate(termStartDate)} ถึง ${formatThaiDate(termEndDate)}`],
      [`แผนก: ${summary.scope.departmentName ?? 'ทุกแผนก'}`],
      [`สาขา: ${summary.scope.programName ?? 'ทุกสาขา'}`],
      [],
      ['ภาพรวม'],
      ['นักเรียนในขอบเขต', summary.scope.totalStudents],
      ['ครูในขอบเขต', summary.scope.totalTeachers],
      ['จำนวนวันที่มีการเช็คชื่อ', studentCheckInStats.totalCheckInDays],
      ['จำนวนรายการที่ถูกเช็คชื่อ', studentCheckInStats.checkedRecords],
      ['อัตราเข้าแถวเฉลี่ย', `${studentCheckInStats.averageAttendanceRate.toFixed(2)}%`],
      ['มาเข้าแถว', studentCheckInStats.studentsCheckedIn, `${studentCheckInStats.checkInPercentage.toFixed(2)}%`],
      [
        'ไม่มาตามปกติ',
        studentCheckInStats.studentsNotCheckedIn,
        `${studentCheckInStats.notCheckedInPercentage.toFixed(2)}%`,
      ],
      [],
      ['แยกตามสถานะ'],
      ['มาเข้าแถว', studentCheckInStats.totals.present],
      ['ขาด', studentCheckInStats.totals.absent],
      ['สาย', studentCheckInStats.totals.late],
      ['ลา', studentCheckInStats.totals.leave],
      ['ฝึกงาน', studentCheckInStats.totals.internship],
      [],
      ['การใช้งานครู'],
      ['ครูทั้งหมด', teacherUsageStats.totalTeachers],
      ['ครูที่ใช้งาน', teacherUsageStats.activeTeachers, `${teacherUsageStats.activePercentage.toFixed(2)}%`],
      ['ครูที่ยังไม่ใช้งาน', teacherUsageStats.inactiveTeachers, `${teacherUsageStats.inactivePercentage.toFixed(2)}%`],
    ];

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(summarySheetData), 'ภาพรวม');

    const dailySheetData = [
      ['วันที่', 'มาเข้าแถว', 'ขาด', 'สาย', 'ลา', 'ฝึกงาน', 'เช็คชื่อรวม', 'นักเรียนในขอบเขต', 'อัตราเข้าแถว (%)'],
      ...dailyBreakdown.map((row) => [
        formatThaiDate(new Date(row.date)),
        row.present,
        row.absent,
        row.late,
        row.leave,
        row.internship,
        row.checkedRecords,
        row.totalStudents,
        row.attendanceRate.toFixed(2),
      ]),
    ];
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(dailySheetData), 'สถิติรายวัน');

    const teacherSheetData = [
      ['รหัสครู', 'ชื่อครู', 'แผนก', 'สาขา', 'จำนวนครั้งที่เช็คชื่อ', 'เช็คชื่อล่าสุด', 'สถานะ'],
      ...teacherUsageStats.teacherActivityDetails.map((teacher) => [
        teacher.teacherId,
        teacher.teacherName,
        teacher.department ?? '-',
        teacher.program ?? '-',
        teacher.checkInCount,
        formatThaiDateTime(teacher.lastCheckInDate),
        teacher.isActive ? 'มีการใช้งาน' : 'ยังไม่ใช้งาน',
      ]),
    ];
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(teacherSheetData), 'สถิติครู');

    XLSX.writeFile(
      workbook,
      `สถิติการใช้งานระบบ_${formatDateForAPI(termStartDate)}_${formatDateForAPI(termEndDate)}.xlsx`,
    );
  };

  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12}>
        <PageHeader
          title='สถิติการใช้งานระบบตามเทอม'
          icon={<ChartBar />}
          actions={
            <Button
              id='term-statistics-export-button'
              variant='contained'
              startIcon={<FaFileExcel />}
              onClick={handleExportExcel}
              disabled={!statistics}
            >
              ดาวน์โหลด Excel
            </Button>
          }
        />
      </Grid>
      <Grid size={12}>
        <Card>
          <CardContent>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <ThaiDatePicker
                  density='compact'
                  id='term-statistics-start-date'
                  label='วันที่เริ่มต้น'
                  value={termStartDate}
                  onChange={setTermStartDate}
                  format='dd/MM/yyyy'
                  placeholder='วัน เดือน ปี'
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <ThaiDatePicker
                  density='compact'
                  id='term-statistics-end-date'
                  label='วันที่สิ้นสุด'
                  value={termEndDate}
                  onChange={setTermEndDate}
                  format='dd/MM/yyyy'
                  placeholder='วัน เดือน ปี'
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <TextField
                  id='term-statistics-department-select'
                  select
                  fullWidth
                  label='แผนก'
                  value={departmentFilter}
                  onChange={(event) => setDepartmentFilter(event.target.value)}
                >
                  <MenuItem value='all'>ทุกแผนก</MenuItem>
                  {departments.map((department) => (
                    <MenuItem key={department.id} value={department.id}>
                      {department.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <TextField
                  id='term-statistics-program-select'
                  select
                  fullWidth
                  label='สาขา'
                  value={programFilter}
                  onChange={(event) => setProgramFilter(event.target.value)}
                >
                  <MenuItem value='all'>ทุกสาขา</MenuItem>
                  {filteredPrograms.map((program) => (
                    <MenuItem key={program.id} value={program.id}>
                      {program.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {error ? (
        <Grid size={12}>
          <Alert severity='error'>{getErrorMessage(error)}</Alert>
        </Grid>
      ) : null}

      {isLoading ? <StatisticsSkeleton /> : null}

      {statistics ? (
        <>
          <Grid size={12}>
            <Card
              sx={{
                p: { xs: 3, sm: 4 },
                display: 'grid',
                gap: 5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
              }}
            >
              <StatItem
                label='นักเรียนทั้งหมด'
                value={`${statistics.summary.scope.totalStudents.toLocaleString()} คน`}
                icon={<AccountGroup />}
                color='primary'
              />
              <Tooltip title='จำนวนที่มาเข้าแถว หารด้วยจำนวนที่เช็คชื่อจริง'>
                <Box id='term-statistics-average-rate' tabIndex={0}>
                  <StatItem
                    label='อัตราเข้าแถวเฉลี่ย'
                    value={`${statistics.studentCheckInStats.averageAttendanceRate.toFixed(2)}%`}
                    icon={<CheckCircleOutline />}
                    color='success'
                  />
                </Box>
              </Tooltip>
              <StatItem
                label='วันที่มีการเช็คชื่อ'
                value={`${statistics.studentCheckInStats.totalCheckInDays.toLocaleString()} วัน`}
                icon={<CalendarCheck />}
                color='info'
              />
            </Card>
          </Grid>

          {hasChartData ? (
            <>
              <Grid size={{ xs: 12, xl: 8 }} sx={{ minWidth: 0 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <DailyAttendanceChart dailyData={statistics.dailyChartData} />
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, xl: 4 }} sx={{ minWidth: 0 }}>
                <Stack spacing={{ xs: 3, md: 4 }}>
                  <Card>
                    <CardContent>
                      <AttendanceChart
                        studentsCheckedIn={statistics.studentCheckInStats.studentsCheckedIn}
                        studentsNotCheckedIn={statistics.studentCheckInStats.studentsNotCheckedIn}
                      />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent>
                      <TeacherUsageChart
                        activeTeachers={statistics.teacherUsageStats.activeTeachers}
                        inactiveTeachers={statistics.teacherUsageStats.inactiveTeachers}
                      />
                    </CardContent>
                  </Card>
                </Stack>
              </Grid>

              <Grid size={12}>
                <DailyBreakdownTable dailyData={statistics.dailyBreakdown} />
              </Grid>
            </>
          ) : (
            <Grid size={12}>
              <Alert severity='info'>ยังไม่มีข้อมูลการเช็คชื่อในช่วงวันที่นี้</Alert>
            </Grid>
          )}

          <Grid size={12}>
            <TeacherActivityTable teachers={statistics.teacherUsageStats.teacherActivityDetails} />
          </Grid>
        </>
      ) : null}
    </Grid>
  );
};

export default TermStatisticsPage;
