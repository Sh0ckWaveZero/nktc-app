import { useMay } from '@/hooks/useMay';
import { useCallback, useMemo, useState } from 'react';
import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import Typography from '@mui/material/Typography';
import { matchesFacet } from '@/@core/components/list-page/facet.utils';
import VisitImagePreviewCell from '@/views/apps/visit/list/components/visit-image-preview-cell';
import VisitRowActions from '@/views/apps/visit/list/components/VisitRowActions';
import VisitStatusChip from '@/views/apps/visit/list/components/visit-status-chip';
import StudentIdentity from '@/components/student-identity';
import { useAuth } from '@/hooks/useAuth';
import { readListParam, readUrlSearchParams, useSyncUrlParams } from '@/hooks/use-url-filter-sync';
import { type TeacherVisitStudentRow, useTeacherVisitStudents } from '@/hooks/queries/useVisits';
import { sortStudentsByStudentId } from '@/utils/student-sort';

export type VisitStatusFilter = 'all' | TeacherVisitStudentRow['visitStatus'];

export interface ClassroomOption {
  id: string;
  name: string;
}

const getAdvisorClassroomId = (value: unknown) => {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return null;
  const classroom = value as { id?: unknown; classroomId?: unknown };
  const classroomId = classroom.id ?? classroom.classroomId;
  return typeof classroomId === 'string' ? classroomId : null;
};

const formatVisitDate = (value: string | Date | null) => {
  if (!value) return '-';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' });
};

/**
 * สถานะและข้อมูลทั้งหมดของหน้ารายการเยี่ยมบ้าน (visit list state and data)
 * รวมค่าตัวกรอง ตัวเลือกห้องเรียน แถวที่กรองแล้ว สถิติหน้า คอลัมน์ตาราง และสถานะ dialog ทั้งสอง
 */
export const useVisitList = () => {
  const { user, loading, isInitialized } = useAuth();

  const [selectedClassroomIds, setSelectedClassroomIds] = useState<string[]>(() => readListParam('classroom'));
  const [searchValue, setSearchValue] = useState(() => readUrlSearchParams().get('q') ?? '');
  const [visitStatusFilter, setVisitStatusFilter] = useState<VisitStatusFilter>(() => {
    const raw = readUrlSearchParams().get('status');
    return raw === 'pending' || raw === 'recorded' ? raw : 'all';
  });

  useSyncUrlParams({
    classroom: selectedClassroomIds.length > 0 ? selectedClassroomIds.join(',') : null,
    q: searchValue.trim() || null,
    status: visitStatusFilter !== 'all' ? visitStatusFilter : null,
  });
  const [detailRow, setDetailRow] = useState<TeacherVisitStudentRow | null>(null);
  const [selectedRow, setSelectedRow] = useState<TeacherVisitStudentRow | null>(null);
  // Bumped on every open so the form starts fresh, but not on close so the exit transition still plays
  const mayCreate = useMay('visits.create');
  const mayUpdate = useMay('visits.update');
  const mayRecord = useCallback(
    (row: TeacherVisitStudentRow | null) => (row?.visitId ? mayUpdate : mayCreate),
    [mayCreate, mayUpdate],
  );
  const [recordSession, setRecordSession] = useState(0);

  const handleClassroomChange = useCallback((value: string[]) => {
    setSelectedClassroomIds(value);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  const handleVisitStatusChange = useCallback((value: VisitStatusFilter) => {
    setVisitStatusFilter(value);
  }, []);

  const handleOpenDetail = useCallback((row: TeacherVisitStudentRow) => {
    setDetailRow(row);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setDetailRow(null);
  }, []);

  const handleDetailRecord = useCallback(() => {
    setSelectedRow(detailRow);
    setRecordSession((current) => current + 1);
    setDetailRow(null);
  }, [detailRow]);

  const handleOpenRecord = useCallback((row: TeacherVisitStudentRow) => {
    setSelectedRow(row);
    setRecordSession((current) => current + 1);
  }, []);

  const handleCloseRecord = useCallback(() => {
    setSelectedRow(null);
  }, []);

  const isTeacher = user?.role?.toLowerCase() === 'teacher';
  const teacherOnClassroom = user?.teacherOnClassroom;
  const advisorClassroomIds = useMemo(() => {
    const classrooms = Array.isArray(teacherOnClassroom) ? teacherOnClassroom : [];
    return classrooms.map(getAdvisorClassroomId).filter((classroomId): classroomId is string => Boolean(classroomId));
  }, [teacherOnClassroom]);
  const hasAdvisorClassrooms = advisorClassroomIds.length > 0;

  const { data: advisorStudents = [], isLoading: isStudentsLoading } = useTeacherVisitStudents(undefined, {
    enabled: Boolean(isInitialized && !loading && isTeacher),
    advisorClassroomIds,
  });

  const classroomOptions = useMemo(() => {
    const classroomMap = new Map<string, ClassroomOption>();
    advisorStudents.forEach((student) => {
      if (student.classroomId && !classroomMap.has(student.classroomId)) {
        classroomMap.set(student.classroomId, { id: student.classroomId, name: student.classroomName });
      }
    });
    return Array.from(classroomMap.values()).sort((l, r) => l.name.localeCompare(r.name, 'th'));
  }, [advisorStudents]);

  // Before the status is applied, so the tabs count what each of them would show
  const matchingRows = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();
    return sortStudentsByStudentId(advisorStudents).filter((row) => {
      const matchesClassroom = matchesFacet(selectedClassroomIds, row.classroomId);
      const matchesSearch =
        !normalizedSearch ||
        [row.studentId, row.fullName, row.classroomName].some((value) =>
          value?.toLowerCase().includes(normalizedSearch),
        );
      return matchesClassroom && matchesSearch;
    });
  }, [advisorStudents, searchValue, selectedClassroomIds]);

  const filteredRows = useMemo(
    () =>
      matchingRows
        .filter((row) => visitStatusFilter === 'all' || row.visitStatus === visitStatusFilter)
        // Work that is left comes first; the student id order holds within each status
        .toSorted((left, right) => Number(left.visitStatus === 'recorded') - Number(right.visitStatus === 'recorded')),
    [matchingRows, visitStatusFilter],
  );

  const statusCounts = useMemo(() => {
    const recorded = matchingRows.filter((row) => row.visitStatus === 'recorded').length;
    return { all: matchingRows.length, pending: matchingRows.length - recorded, recorded };
  }, [matchingRows]);

  const visitProgress = useMemo(
    () => ({
      recorded: advisorStudents.filter((row) => row.visitStatus === 'recorded').length,
      total: advisorStudents.length,
    }),
    [advisorStudents],
  );

  const columns = useMemo<GridColDef<TeacherVisitStudentRow>[]>(
    () => [
      {
        flex: 0.3,
        minWidth: 240,
        field: 'fullName',
        headerName: 'ชื่อ-นามสกุล',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <StudentIdentity
            studentKey={row.studentKey}
            fullName={row.fullName}
            studentId={row.studentId}
            mobileClassroom={row.classroomName}
          />
        ),
      },
      {
        flex: 0.14,
        minWidth: 150,
        field: 'visitStatus',
        headerName: 'สถานะบันทึก',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => <VisitStatusChip row={row} />,
      },
      {
        flex: 0.14,
        minWidth: 140,
        field: 'visitDate',
        headerName: 'วันที่เยี่ยมบ้าน',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <Typography variant='body2'>{formatVisitDate(row.visitDate)}</Typography>
        ),
      },
      {
        flex: 0.14,
        minWidth: 110,
        field: 'images',
        headerName: 'รูปภาพ',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => <VisitImagePreviewCell row={row} />,
      },
      {
        flex: 0.16,
        minWidth: 170,
        field: 'classroomName',
        headerName: 'ห้องเรียน',
        sortable: false,
      },
      {
        ...ROW_ACTIONS_COLUMN,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <VisitRowActions
            row={row}
            onOpenDetail={handleOpenDetail}
            onOpenRecord={mayRecord(row) ? handleOpenRecord : undefined}
          />
        ),
      },
    ],
    [handleOpenDetail, handleOpenRecord, mayRecord],
  );

  return {
    isTeacher,
    hasAdvisorClassrooms,
    classroomOptions,
    filteredRows,
    statusCounts,
    visitProgress,
    columns,
    isGridLoading: loading || isStudentsLoading,
    selectedClassroomIds,
    searchValue,
    visitStatusFilter,
    handleClassroomChange,
    handleSearchChange,
    handleVisitStatusChange,
    detailRow,
    selectedRow,
    mayRecord,
    recordSession,
    handleCloseDetail,
    handleDetailRecord,
    handleCloseRecord,
  };
};
