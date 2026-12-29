'use client';

import PageHeader from '@/@core/components/page-header';
import { useMemo, useState } from 'react';
import { Alert, Box, Button } from '@mui/material';
import { toast } from 'react-toastify';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import { useClassrooms, useDepartments, useTeachers } from '@/hooks/queries';
import { useMay } from '@/hooks/useMay';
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
import {
  AccountGroup,
  CheckCircleOutline,
  FileDownloadOutlined as FileDownloadOutlinedIcon,
  HomeHeart,
  HumanMaleBoard,
} from '@/@core/components/icon/lucide';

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

const AdminVisitReportPage = () => {
  const [departmentFilter, setDepartmentFilter] = useState<string>(ALL_DEPARTMENTS_VALUE);
  const [search, setSearch] = useState('');
  const [progress, setProgress] = useState<VisitProgressFilter>([]);
  const [isExporting, setIsExporting] = useState(false);

  const { data: departments = [], isLoading: isDepartmentsLoading } = useDepartments();
  const mayReadTeachers = useMay('teachers.read');
  const { data: teachers = [] } = useTeachers({ take: 1000 }, { enabled: mayReadTeachers });

  const reportQueryParams = useMemo(
    () => (departmentFilter === ALL_DEPARTMENTS_VALUE ? undefined : { departmentId: departmentFilter }),
    [departmentFilter],
  );

  const { data: classrooms = [] } = useClassrooms(reportQueryParams);

  const { data = EMPTY_ROWS, isLoading, isFetching, isError, error } = useAdminVisitSummaryReport(reportQueryParams);

  const selectedDepartmentName = useMemo(() => {
    if (departmentFilter === ALL_DEPARTMENTS_VALUE) {
      return 'ทุกแผนก';
    }

    return departments.find((department) => department.id === departmentFilter)?.name || 'ไม่ระบุแผนก';
  }, [departmentFilter, departments]);

  const totalStudents = useMemo(() => getAdvisorScopeStudentTotal(teachers, classrooms), [classrooms, teachers]);

  const teacherCounts = useMemo(() => countVisitTeachers(data), [data]);
  const completeRowCount = data.filter(isVisitComplete).length;
  const visibleRows = useMemo(() => filterVisitRows(data, search, progress), [data, progress, search]);

  const errorMessage = error instanceof Error ? error.message : 'ไม่สามารถโหลดรายงานการเยี่ยมบ้านได้';

  const handleExportExcel = async () => {
    if (data.length === 0) {
      return;
    }

    setIsExporting(true);
    try {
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
    } catch {
      toast.error('ดาวน์โหลดไฟล์ Excel ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Box id='admin-visit-report-page' sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 4, md: 6 } }}>
      <PageHeader
        id='admin-visit-report-header'
        title='รายงานการเยี่ยมบ้าน'
        icon={<HomeHeart />}
        facts={[selectedDepartmentName]}
        isLoading={isLoading}
        stats={
          isLoading || data.length > 0
            ? [
                { label: 'ครูที่บันทึกแล้ว', value: teacherCounts.total, icon: <HumanMaleBoard />, color: 'primary' },
                {
                  label: 'ครูที่บันทึกครบทุกคน',
                  value: teacherCounts.complete,
                  icon: <CheckCircleOutline />,
                  color: 'success',
                },
                // Counted through the advisors, so it is unknown to a role that may not read teachers
                {
                  label: 'นักเรียนทั้งหมด',
                  value: mayReadTeachers ? totalStudents : '-',
                  icon: <AccountGroup />,
                  color: 'info',
                },
              ]
            : []
        }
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
        <ListFilterBar
          id='admin-visit-report-filters'
          onReset={
            search || progress.length > 0 || departmentFilter !== ALL_DEPARTMENTS_VALUE
              ? () => {
                  setSearch('');
                  setProgress([]);
                  setDepartmentFilter(ALL_DEPARTMENTS_VALUE);
                }
              : undefined
          }
        >
          <ListSearchField
            id='admin-visit-report-search-input'
            label='ค้นหาครูหรือห้องเรียน'
            placeholder='ชื่อครูหรือห้องเรียน'
            value={search}
            onChange={setSearch}
          />
          <FacetFilter
            id='admin-visit-report-department-filter'
            label='แผนกวิชา'
            single
            loading={isDepartmentsLoading}
            options={departments.map(({ id, name }) => ({ value: id, label: name }))}
            value={departmentFilter === ALL_DEPARTMENTS_VALUE ? [] : [departmentFilter]}
            onChange={([departmentId = ALL_DEPARTMENTS_VALUE]) => setDepartmentFilter(departmentId)}
          />
          <FacetFilter
            id='admin-visit-report-progress-filter'
            label='ความคืบหน้า'
            options={[
              { value: 'incomplete', label: `ยังไม่ครบ (${data.length - completeRowCount})` },
              { value: 'complete', label: `ครบแล้ว (${completeRowCount})` },
            ]}
            value={progress}
            onChange={(value) => setProgress(value as VisitProgressFilter)}
          />
        </ListFilterBar>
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
