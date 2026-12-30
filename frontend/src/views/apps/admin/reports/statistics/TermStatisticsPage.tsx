'use client';

import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';

import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import useFillHeight from '@/@core/components/data-grid/use-fill-height';
import { FaFileExcel } from '@/@core/components/icon/lucide';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { formatDateForAPI, formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import { useDepartments, usePrograms, useTermStatistics } from '@/hooks/queries';
import { useAcademicCalendarSettings } from '@/hooks/queries/useAcademicCalendar';
import type { TermStatisticsResponse } from '@/hooks/queries/useStatistics';
import { formatCount, getErrorMessage } from '@/views/pages/home/admin-home.utils';

import AttendanceTrendWidget from './components/AttendanceTrendWidget';
import DailyBreakdownTable from './components/DailyBreakdownTable';
import StudentStatusWidget from './components/StudentStatusWidget';
import TeacherActivityTable, { type TeacherStatusFilter } from './components/TeacherActivityTable';
import TeacherUsageWidget from './components/TeacherUsageWidget';
import { exportStatisticsWorkbook } from './statistics-export.utils';
import { getActivePreset, getPresetDateRange, getPresetStartDate, type PeriodPreset } from './statistics-page.utils';

type StatisticsView = 'overview' | 'teachers' | 'daily';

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

const StatisticsSkeleton = ({ view }: { view: StatisticsView }) =>
  view === 'overview' ? (
    <Box sx={OVERVIEW_GRID_SX} aria-busy='true'>
      <Skeleton variant='rounded' height={520} />
      <Box sx={SIDE_GRID_SX}>
        <Skeleton variant='rounded' height={248} />
        <Skeleton variant='rounded' height={248} />
      </Box>
    </Box>
  ) : (
    <Skeleton variant='rounded' height={520} aria-busy='true' />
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

/** Grows to the bottom of the screen, and the chart takes the space. */
const StatisticsOverview = ({
  statistics,
  onShowInactive,
}: {
  statistics: TermStatisticsResponse;
  onShowInactive: () => void;
}) => {
  const { ref, maxHeight } = useFillHeight(true);

  return (
    <Box ref={ref} id='term-statistics-overview' sx={{ ...OVERVIEW_GRID_SX, minHeight: { lg: maxHeight } }}>
      <AttendanceTrendWidget statistics={statistics} />
      <Box sx={SIDE_GRID_SX}>
        <TeacherUsageWidget teacherStats={statistics.teacherUsageStats} onShowInactive={onShowInactive} />
        <StudentStatusWidget totals={statistics.studentCheckInStats.totals} />
      </Box>
    </Box>
  );
};

const getHeaderFacts = (
  startDate: Date | null,
  endDate: Date | null,
  isRangeReversed: boolean,
  scope?: TermStatisticsResponse['summary']['scope'],
) => [
  startDate && endDate && !isRangeReversed && `${formatThaiDate(startDate)} ถึง ${formatThaiDate(endDate)}`,
  scope && `นักเรียน ${formatCount(scope.totalStudents)} คน`,
  scope && `ครู ${formatCount(scope.totalTeachers)} คน`,
];

const StatisticsContent = ({
  statistics,
  view,
  teacherStatus,
  onStatusChange,
  onShowInactive,
}: {
  statistics?: TermStatisticsResponse;
  view: StatisticsView;
  teacherStatus: TeacherStatusFilter;
  onStatusChange: (status: TeacherStatusFilter) => void;
  onShowInactive: () => void;
}) => {
  if (!statistics) return null;
  if (view === 'overview') return <StatisticsOverview statistics={statistics} onShowInactive={onShowInactive} />;
  if (view === 'teachers') {
    return (
      <Box id='term-statistics-teachers'>
        <TeacherActivityTable
          teachers={statistics.teacherUsageStats.teacherActivityDetails}
          status={teacherStatus}
          onStatusChange={onStatusChange}
        />
      </Box>
    );
  }
  return <DailyBreakdownTable dailyData={statistics.dailyBreakdown} />;
};

const TermStatisticsPage = () => {
  const [today] = useState(() => new Date());
  const [preset, setPreset] = useState<PeriodPreset>('year');
  const [startDate, setStartDate] = useState<Date | null>(() => getPresetStartDate('year', today));
  const [endDate, setEndDate] = useState<Date | null>(today);
  const [departmentId, setDepartmentId] = useState('all');
  const [programId, setProgramId] = useState('all');
  const [isExporting, setIsExporting] = useState(false);
  const [view, setView] = useState<StatisticsView>('overview');
  const [teacherStatus, setTeacherStatus] = useState<TeacherStatusFilter>([]);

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

  const { data: calendarSettings } = useAcademicCalendarSettings();
  const { data: statistics, error, isLoading } = useTermStatistics(queryParams);

  const handleShowInactive = () => {
    setTeacherStatus(['inactive']);
    setView('teachers');
  };

  const handlePresetChange = (nextPreset: PeriodPreset | 'custom') => {
    if (nextPreset === 'custom') return;
    const range = getPresetDateRange(nextPreset, today, calendarSettings);
    if (!range) return;

    setPreset(nextPreset);
    setStartDate(range.start);
    setEndDate(range.end);
  };

  const periodOptions = useMemo(() => {
    const options: Array<{ value: PeriodPreset | 'custom'; label: string; id: string }> = [
      { value: 'year', label: 'ปีการศึกษานี้', id: 'term-statistics-period-year' },
    ];
    if (calendarSettings) {
      options.push(
        { value: 'term1', label: calendarSettings.term1Name, id: 'term-statistics-period-term1' },
        { value: 'term2', label: calendarSettings.term2Name, id: 'term-statistics-period-term2' },
      );
    }
    options.push(
      { value: 'month', label: 'เดือนนี้', id: 'term-statistics-period-month' },
      { value: 'recent', label: '30 วันล่าสุด', id: 'term-statistics-period-recent' },
    );
    return options;
  }, [calendarSettings]);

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
      <PageSummaryBar
        id='term-statistics-header'
        screenReaderTitle='สถิติการใช้งานระบบ'
        facts={getHeaderFacts(startDate, endDate, isRangeReversed, scope)}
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
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 3, mb: 3 }}>
          <SegmentedControl<StatisticsView>
            value={view}
            onChange={setView}
            aria-label='มุมมอง'
            options={[
              { value: 'overview', label: 'ภาพรวม', id: 'term-statistics-view-overview' },
              { value: 'teachers', label: 'รายชื่อครู', id: 'term-statistics-view-teachers' },
              { value: 'daily', label: 'ตารางรายวัน', id: 'term-statistics-view-daily' },
            ]}
          />
          <SegmentedControl<PeriodPreset | 'custom'>
            value={getActivePreset(startDate, endDate, today, preset, calendarSettings)}
            onChange={handlePresetChange}
            aria-label='ช่วงเวลา'
            options={periodOptions}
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
      {isLoading && <StatisticsSkeleton view={view} />}

      <StatisticsContent
        statistics={statistics}
        view={view}
        teacherStatus={teacherStatus}
        onStatusChange={setTeacherStatus}
        onShowInactive={handleShowInactive}
      />
    </Stack>
  );
};

export default TermStatisticsPage;
