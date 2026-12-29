'use client';

import { useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';

import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import { ChartBar, FaFileExcel } from '@/@core/components/icon/lucide';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { formatDateForAPI, formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import PageHeader from '@/@core/components/page-header';
import { useDepartments, usePrograms, useTermStatistics } from '@/hooks/queries';
import { formatCount, getErrorMessage } from '@/views/pages/home/admin-home.utils';

import AttendanceTrendWidget from './components/AttendanceTrendWidget';
import DailyBreakdownTable from './components/DailyBreakdownTable';
import StudentStatusWidget from './components/StudentStatusWidget';
import TeacherActivityTable, { type TeacherStatusFilter } from './components/TeacherActivityTable';
import TeacherUsageWidget from './components/TeacherUsageWidget';
import { exportStatisticsWorkbook } from './statistics-export.utils';
import { getActivePreset, getPresetStartDate, type PeriodPreset } from './statistics-page.utils';

const OVERVIEW_GRID_SX = {
  display: 'grid',
  gap: { xs: 4, md: 6 },
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
} as const;

const SIDE_GRID_SX = {
  display: 'grid',
  gap: { xs: 4, md: 6 },
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))', lg: 'minmax(0, 1fr)' },
} as const;

const StatisticsSkeleton = () => (
  <>
    <Box sx={OVERVIEW_GRID_SX} aria-busy='true'>
      <Skeleton variant='rounded' height={520} />
      <Box sx={SIDE_GRID_SX}>
        <Skeleton variant='rounded' height={248} />
        <Skeleton variant='rounded' height={248} />
      </Box>
    </Box>
    <Skeleton variant='rounded' height={420} />
  </>
);

interface ProgramFiltersProps {
  departmentId: string;
  programId: string;
  onDepartmentChange: (id: string) => void;
  onProgramChange: (id: string) => void;
}

const ProgramFilters = ({ departmentId, programId, onDepartmentChange, onProgramChange }: ProgramFiltersProps) => {
  const { data: departments = [] } = useDepartments();
  const { data: programs = [] } = usePrograms();

  const departmentPrograms =
    departmentId === 'all' ? programs : programs.filter((program) => program.departmentId === departmentId);

  return (
    <>
      <FacetFilter
        id='term-statistics-department-filter'
        label='แผนก'
        single
        options={departments.map(({ id, name }) => ({ value: id, label: name }))}
        value={departmentId === 'all' ? [] : [departmentId]}
        onChange={([id = 'all']) => onDepartmentChange(id)}
      />
      <FacetFilter
        id='term-statistics-program-filter'
        label='สาขา'
        single
        options={departmentPrograms.map(({ id, name }) => ({ value: id, label: name }))}
        value={programId === 'all' ? [] : [programId]}
        onChange={([id = 'all']) => onProgramChange(id)}
      />
    </>
  );
};

/** Stays mounted while other dates load, so the chosen view and filter are kept. */
const StatisticsDetails = ({ statistics }: { statistics: ReturnType<typeof useTermStatistics>['data'] }) => {
  const [detailView, setDetailView] = useState<'teachers' | 'daily'>('teachers');
  const [teacherStatus, setTeacherStatus] = useState<TeacherStatusFilter>([]);
  const detailRef = useRef<HTMLDivElement>(null);

  const handleShowInactive = () => {
    setDetailView('teachers');
    setTeacherStatus(['inactive']);
    detailRef.current?.focus({ preventScroll: true });
    detailRef.current?.scrollIntoView({ block: 'start' });
  };

  if (!statistics) return null;

  return (
    <>
      <Box sx={OVERVIEW_GRID_SX}>
        <AttendanceTrendWidget statistics={statistics} />
        <Box sx={SIDE_GRID_SX}>
          <TeacherUsageWidget teacherStats={statistics.teacherUsageStats} onShowInactive={handleShowInactive} />
          <StudentStatusWidget totals={statistics.studentCheckInStats.totals} />
        </Box>
      </Box>

      <Box
        ref={detailRef}
        id='term-statistics-detail'
        role='region'
        aria-labelledby='term-statistics-detail-title'
        tabIndex={-1}
        sx={{ scrollMarginTop: 80, outline: 'none' }}
      >
        <Box sx={{ pb: 4 }}>
          <WidgetHeader
            id='term-statistics-detail-title'
            disablePadding
            title={detailView === 'teachers' ? 'การเช็คชื่อของครู' : 'สถิติรายวัน'}
            action={
              <SegmentedControl
                value={detailView}
                onChange={setDetailView}
                aria-label='ข้อมูลในตาราง'
                options={[
                  { value: 'teachers', label: 'รายครู', id: 'term-statistics-detail-teachers' },
                  { value: 'daily', label: 'รายวัน', id: 'term-statistics-detail-daily' },
                ]}
              />
            }
          />
        </Box>
        {detailView === 'teachers' ? (
          <TeacherActivityTable
            teachers={statistics.teacherUsageStats.teacherActivityDetails}
            status={teacherStatus}
            onStatusChange={setTeacherStatus}
          />
        ) : (
          <DailyBreakdownTable dailyData={statistics.dailyBreakdown} />
        )}
      </Box>
    </>
  );
};

const TermStatisticsPage = () => {
  const [today] = useState(() => new Date());
  const [preset, setPreset] = useState<PeriodPreset>('year');
  const [startDate, setStartDate] = useState<Date | null>(() => getPresetStartDate('year', today));
  const [endDate, setEndDate] = useState<Date | null>(today);
  const [departmentId, setDepartmentId] = useState('all');
  const [programId, setProgramId] = useState('all');
  const [isExporting, setIsExporting] = useState(false);

  const startDateParam = formatDateForAPI(startDate);
  const endDateParam = formatDateForAPI(endDate);
  const isRangeReversed = Boolean(startDateParam && endDateParam && startDateParam > endDateParam);

  const queryParams = useMemo(
    () => ({
      // The query stays off while a date is empty, so a reversed range is never sent.
      startDate: isRangeReversed ? '' : startDateParam,
      endDate: endDateParam,
      departmentId,
      programId,
    }),
    [departmentId, endDateParam, isRangeReversed, programId, startDateParam],
  );

  const { data: statistics, error, isLoading } = useTermStatistics(queryParams);

  const handlePresetChange = (nextPreset: PeriodPreset | 'custom') => {
    if (nextPreset === 'custom') return;

    setPreset(nextPreset);
    setStartDate(getPresetStartDate(nextPreset, today));
    setEndDate(today);
  };

  const handleDepartmentChange = (nextDepartmentId: string) => {
    setDepartmentId(nextDepartmentId);
    setProgramId('all');
  };

  const handleExportExcel = async () => {
    if (!statistics || !startDate || !endDate) return;

    setIsExporting(true);
    try {
      await exportStatisticsWorkbook(statistics, startDate, endDate);
    } catch {
      toast.error('ดาวน์โหลดไฟล์ Excel ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsExporting(false);
    }
  };

  const scope = statistics?.summary.scope;

  return (
    <Stack id='term-statistics-page' sx={{ gap: { xs: 4, md: 6 } }}>
      <PageHeader
        id='term-statistics-header'
        title='สถิติการใช้งานระบบ'
        icon={<ChartBar />}
        facts={[
          startDate && endDate && !isRangeReversed && `${formatThaiDate(startDate)} ถึง ${formatThaiDate(endDate)}`,
          scope && `นักเรียน ${formatCount(scope.totalStudents)} คน`,
          scope && `ครู ${formatCount(scope.totalTeachers)} คน`,
        ]}
        actions={
          <Button
            id='term-statistics-export-button'
            variant='contained'
            size='small'
            startIcon={<FaFileExcel />}
            onClick={handleExportExcel}
            disabled={!statistics || isExporting}
          >
            ดาวน์โหลด Excel
          </Button>
        }
      />

      <Box>
        <Box sx={{ mb: 3, overflowX: 'auto' }}>
          <SegmentedControl<PeriodPreset | 'custom'>
            value={getActivePreset(startDate, endDate, today, preset)}
            onChange={handlePresetChange}
            aria-label='ช่วงเวลา'
            options={[
              { value: 'year', label: 'ปีการศึกษานี้', id: 'term-statistics-period-year' },
              { value: 'month', label: 'เดือนนี้', id: 'term-statistics-period-month' },
              { value: 'recent', label: '30 วันล่าสุด', id: 'term-statistics-period-recent' },
            ]}
          />
        </Box>
        <ListFilterBar
          id='term-statistics-filters'
          onReset={departmentId !== 'all' || programId !== 'all' ? () => handleDepartmentChange('all') : undefined}
        >
          <ThaiDatePicker
            density='compact'
            id='term-statistics-start-date'
            label='วันที่เริ่มต้น'
            value={startDate}
            onChange={setStartDate}
            format='dd/MM/yyyy'
            placeholder='วัน เดือน ปี'
          />
          <ThaiDatePicker
            density='compact'
            id='term-statistics-end-date'
            label='วันที่สิ้นสุด'
            value={endDate}
            onChange={setEndDate}
            format='dd/MM/yyyy'
            placeholder='วัน เดือน ปี'
          />
          <ProgramFilters
            departmentId={departmentId}
            programId={programId}
            onDepartmentChange={handleDepartmentChange}
            onProgramChange={setProgramId}
          />
        </ListFilterBar>
      </Box>

      {isRangeReversed && <Alert severity='warning'>วันที่เริ่มต้นต้องไม่อยู่หลังวันที่สิ้นสุด</Alert>}
      {error && <Alert severity='error'>{getErrorMessage(error, 'ไม่สามารถโหลดสถิติการใช้งานระบบได้')}</Alert>}
      {isLoading && <StatisticsSkeleton />}

      <StatisticsDetails statistics={statistics} />
    </Stack>
  );
};

export default TermStatisticsPage;
