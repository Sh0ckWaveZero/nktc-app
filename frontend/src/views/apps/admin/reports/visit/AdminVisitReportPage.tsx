'use client';

import { departmentOption } from '@/components/department-options';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import { useMemo, useState } from 'react';
import { Alert, Box, Button } from '@mui/material';
import { toast } from 'react-toastify';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import { useClassrooms, useDepartments, useTeachers } from '@/hooks/queries';
import { useMay } from '@/hooks/useMay';
import { readListParam, readUrlSearchParams, useSyncUrlParams } from '@/hooks/use-url-filter-sync';
import { useAdminVisitSummaryReport, type AdminVisitSummaryRow } from '@/hooks/queries/useVisits';
import { getAdvisorScopeStudentTotal } from './advisor-scope.utils';
import VisitSummaryTable from './components/VisitSummaryTable';
import {
  countVisitTeachers,
  filterVisitRows,
  formatStudentProgress,
  formatVisitDate,
  getRecordedAt,
  isVisitComplete,
  type VisitProgressFilter,
} from './visit-report.utils';
import { FileDownloadOutlined as FileDownloadOutlinedIcon } from '@/@core/components/icon/lucide';

const ALL_DEPARTMENTS_VALUE = 'all';
const EMPTY_ROWS: AdminVisitSummaryRow[] = [];

const sanitizeFileSegment = (value: string) => {
  return (
    value
      .trim()
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, '_') || 'all_departments'
  );
};

const readInitialVisitReportFilters = () => {
  const params = readUrlSearchParams();
  return {
    department: params.get('department') || ALL_DEPARTMENTS_VALUE,
    search: params.get('q') ?? '',
    progress: readListParam('progress').filter(
      (value): value is VisitProgressFilter[number] => value === 'incomplete' || value === 'complete',
    ),
  };
};

const buildVisitHeaderStats = (
  isLoading: boolean,
  rowCount: number,
  teacherCounts: { total: number; complete: number },
  mayReadTeachers: boolean,
  totalStudents: number,
) => {
  if (!isLoading && rowCount === 0) return [];
  return [
    { label: 'ครูที่บันทึกแล้ว', value: teacherCounts.total, dotColor: 'primary.main' as const },
    { label: 'ครูที่บันทึกครบทุกคน', value: teacherCounts.complete, dotColor: 'success.main' as const },
    // Counted through the advisors, so it is unknown to a role that may not read teachers
    { label: 'นักเรียนทั้งหมด', value: mayReadTeachers ? totalStudents : '-', dotColor: 'info.main' as const },
  ];
};

const exportVisitReportExcel = async (data: AdminVisitSummaryRow[], selectedDepartmentName: string) => {
  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();
  const exportedAt = new Date();
  const sheetData = [
    ['รายงานการเยี่ยมบ้าน'],
    [`แผนกวิชา: ${selectedDepartmentName}`],
    [
      `วันที่ส่งออก: ${exportedAt.toLocaleDateString('th-TH', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}`,
    ],
    [],
    ['ชื่อครู', 'วันที่บันทึกล่าสุด', 'แผนกวิชา', 'ห้องเรียน', 'จำนวนนักเรียนที่บันทึกแล้ว/ทั้งหมด'],
    ...data.map((row) => [
      row.teacherName,
      formatVisitDate(getRecordedAt(row)),
      row.departmentName,
      row.classroomName,
      formatStudentProgress(row.recordedStudentCount, row.studentCount),
    ]),
  ];

  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(sheetData), 'รายงานการเยี่ยมบ้าน');
  XLSX.writeFile(
    workbook,
    `visit_report_${sanitizeFileSegment(selectedDepartmentName)}_${new Date().toISOString().slice(0, 10)}.xlsx`,
  );
};

interface VisitReportFiltersProps {
  search: string;
  departmentFilter: string;
  progress: VisitProgressFilter;
  departments: Array<{ id: string; name: string; icon?: string | null }>;
  isDepartmentsLoading: boolean;
  totalRows: number;
  completeRowCount: number;
  onSearchChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  onProgressChange: (value: VisitProgressFilter) => void;
  onReset: () => void;
}

const VisitReportFilters = ({
  search,
  departmentFilter,
  progress,
  departments,
  isDepartmentsLoading,
  totalRows,
  completeRowCount,
  onSearchChange,
  onDepartmentChange,
  onProgressChange,
  onReset,
}: VisitReportFiltersProps) => {
  const hasActiveFilter = Boolean(search || progress.length > 0 || departmentFilter !== ALL_DEPARTMENTS_VALUE);

  return (
    <ListFilterBar id='admin-visit-report-filters' onReset={hasActiveFilter ? onReset : undefined}>
      <ListSearchField
        id='admin-visit-report-search-input'
        label='ค้นหาครูหรือห้องเรียน'
        placeholder='ชื่อครูหรือห้องเรียน'
        value={search}
        onChange={onSearchChange}
      />
      <FacetFilter
        id='admin-visit-report-department-filter'
        label='แผนกวิชา'
        single
        loading={isDepartmentsLoading}
        options={departments.map(departmentOption)}
        value={departmentFilter === ALL_DEPARTMENTS_VALUE ? [] : [departmentFilter]}
        onChange={([departmentId = ALL_DEPARTMENTS_VALUE]) => onDepartmentChange(departmentId)}
      />
      <FacetFilter
        id='admin-visit-report-progress-filter'
        label='ความคืบหน้า'
        options={[
          { value: 'incomplete', label: `ยังไม่ครบ (${totalRows - completeRowCount})` },
          { value: 'complete', label: `ครบแล้ว (${completeRowCount})` },
        ]}
        value={progress}
        onChange={(value) => onProgressChange(value as VisitProgressFilter)}
      />
    </ListFilterBar>
  );
};

const AdminVisitReportPage = () => {
  const [initialFilters] = useState(readInitialVisitReportFilters);
  const [departmentFilter, setDepartmentFilter] = useState<string>(initialFilters.department);
  const [search, setSearch] = useState(initialFilters.search);
  const [progress, setProgress] = useState<VisitProgressFilter>(initialFilters.progress);
  const [isExporting, setIsExporting] = useState(false);

  useSyncUrlParams({
    department: departmentFilter !== ALL_DEPARTMENTS_VALUE ? departmentFilter : null,
    q: search.trim() || null,
    progress: progress.length > 0 ? progress.join(',') : null,
  });

  const { data: departments = [], isLoading: isDepartmentsLoading } = useDepartments();
  const mayReadTeachers = useMay('teachers.read');
  const { data: teachers = [] } = useTeachers({ take: 1000 }, { enabled: mayReadTeachers });

  const reportQueryParams = useMemo(
    () => (departmentFilter === ALL_DEPARTMENTS_VALUE ? undefined : { departmentId: departmentFilter }),
    [departmentFilter],
  );

  const { data: classrooms = [] } = useClassrooms(reportQueryParams);
  const { data = EMPTY_ROWS, isLoading, isFetching, isError, error } = useAdminVisitSummaryReport(reportQueryParams);

  const selectedDepartmentName =
    departmentFilter === ALL_DEPARTMENTS_VALUE
      ? 'ทุกแผนก'
      : departments.find((department) => department.id === departmentFilter)?.name || 'ไม่ระบุแผนก';
  const totalStudents = useMemo(() => getAdvisorScopeStudentTotal(teachers, classrooms), [classrooms, teachers]);
  const teacherCounts = useMemo(() => countVisitTeachers(data), [data]);
  const completeRowCount = data.filter(isVisitComplete).length;
  const visibleRows = useMemo(() => filterVisitRows(data, search, progress), [data, progress, search]);
  const errorMessage = error instanceof Error ? error.message : 'ไม่สามารถโหลดรายงานการเยี่ยมบ้านได้';

  const handleReset = () => {
    setSearch('');
    setProgress([]);
    setDepartmentFilter(ALL_DEPARTMENTS_VALUE);
  };

  const handleExportExcel = async () => {
    if (data.length === 0) return;

    setIsExporting(true);
    try {
      await exportVisitReportExcel(data, selectedDepartmentName);
    } catch {
      toast.error('ดาวน์โหลดไฟล์ Excel ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Box id='admin-visit-report-page' sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 4, md: 6 } }}>
      <PageSummaryBar
        id='admin-visit-report-header'
        screenReaderTitle='รายงานการเยี่ยมบ้าน'
        facts={[selectedDepartmentName]}
        isLoading={isLoading}
        stats={buildVisitHeaderStats(isLoading, data.length, teacherCounts, mayReadTeachers, totalStudents)}
        actions={
          <Button
            id='admin-visit-report-export-button'
            variant='contained'
            size='small'
            startIcon={<FileDownloadOutlinedIcon />}
            onClick={handleExportExcel}
            disabled={isExporting || isLoading || isFetching || data.length === 0}
          >
            ดาวน์โหลด Excel
          </Button>
        }
      />
      <Box id='admin-visit-report-content'>
        <VisitReportFilters
          search={search}
          departmentFilter={departmentFilter}
          progress={progress}
          departments={departments}
          isDepartmentsLoading={isDepartmentsLoading}
          totalRows={data.length}
          completeRowCount={completeRowCount}
          onSearchChange={setSearch}
          onDepartmentChange={setDepartmentFilter}
          onProgressChange={setProgress}
          onReset={handleReset}
        />
        {isError ? (
          <Alert id='admin-visit-report-error-alert' severity='error'>
            {errorMessage}
          </Alert>
        ) : (
          <VisitSummaryTable rows={visibleRows} hasRecords={data.length > 0} loading={isLoading} />
        )}
      </Box>
    </Box>
  );
};

export default AdminVisitReportPage;
