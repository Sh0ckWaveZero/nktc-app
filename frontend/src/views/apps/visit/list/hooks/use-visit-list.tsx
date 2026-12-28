import { useCallback, useMemo, useState } from 'react';
import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import Typography from '@mui/material/Typography';
import type { PageStat } from '@/@core/components/page-header';
import VisitImagePreviewCell from '@/views/apps/visit/list/components/visit-image-preview-cell';
import VisitRowActions from '@/views/apps/visit/list/components/VisitRowActions';
import VisitStatusChip from '@/views/apps/visit/list/components/visit-status-chip';
import { useAuth } from '@/hooks/useAuth';
import { type TeacherVisitStudentRow, useTeacherVisitStudents } from '@/hooks/queries/useVisits';
import { sortStudentsByStudentId } from '@/utils/student-sort';
import { AccountGroup, CheckCircleOutline, ClockOutline } from '@/@core/components/icon/lucide';

export type VisitStatusFilter = 'all' | 'recorded' | 'pending';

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

  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [visitStatusFilter, setVisitStatusFilter] = useState<VisitStatusFilter>('all');
  const [detailRow, setDetailRow] = useState<TeacherVisitStudentRow | null>(null);
  const [selectedRow, setSelectedRow] = useState<TeacherVisitStudentRow | null>(null);
  // Bumped on every open so the form starts fresh, but not on close so the exit transition still plays
  const [recordSession, setRecordSession] = useState(0);

  const handleClassroomChange = useCallback((value: ClassroomOption | null) => {
    setSelectedClassroomId(value?.id ?? null);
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

  const filteredRows = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();
    return sortStudentsByStudentId(advisorStudents).filter((row) => {
      const matchesClassroom = selectedClassroomId ? row.classroomId === selectedClassroomId : true;
      const matchesSearch =
        !normalizedSearch ||
        [row.studentId, row.fullName, row.classroomName].some((value) =>
          value?.toLowerCase().includes(normalizedSearch),
        );
      const matchesStatus =
        visitStatusFilter === 'all' ||
        (visitStatusFilter === 'recorded' && row.visitStatus === 'recorded') ||
        (visitStatusFilter === 'pending' && row.visitStatus !== 'recorded');
      return matchesClassroom && matchesSearch && matchesStatus;
    });
  }, [advisorStudents, searchValue, selectedClassroomId, visitStatusFilter]);

  const summaryItems = useMemo<PageStat[]>(() => {
    const recordedCount = filteredRows.filter((row) => row.visitStatus === 'recorded').length;
    const pendingCount = filteredRows.length - recordedCount;
    return [
      { label: 'นักเรียนทั้งหมด', value: filteredRows.length, icon: <AccountGroup />, color: 'primary' },
      { label: 'บันทึกแล้ว', value: recordedCount, icon: <CheckCircleOutline />, color: 'success' },
      { label: 'รอบันทึก', value: pendingCount, icon: <ClockOutline />, color: 'warning' },
    ];
  }, [filteredRows]);

  const columns = useMemo<GridColDef<TeacherVisitStudentRow>[]>(
    () => [
      {
        flex: 0.12,
        minWidth: 120,
        field: 'studentId',
        headerName: 'รหัสนักเรียน',
        sortable: false,
      },
      {
        flex: 0.24,
        minWidth: 190,
        field: 'fullName',
        headerName: 'ชื่อ-นามสกุล',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <Typography noWrap variant='body2' sx={{ fontWeight: 500, color: 'text.primary' }}>
            {row.fullName}
          </Typography>
        ),
      },
      {
        flex: 0.16,
        minWidth: 170,
        field: 'classroomName',
        headerName: 'ห้องเรียน',
        sortable: false,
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
        width: 236,
        field: 'actions',
        headerName: 'การดำเนินการ',
        sortable: false,
        align: 'right',
        headerAlign: 'right',
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <VisitRowActions row={row} onOpenDetail={handleOpenDetail} onOpenRecord={handleOpenRecord} />
        ),
      },
    ],
    [handleOpenDetail, handleOpenRecord],
  );

  return {
    isTeacher,
    hasAdvisorClassrooms,
    classroomOptions,
    filteredRows,
    summaryItems,
    columns,
    isGridLoading: loading || isStudentsLoading,
    selectedClassroomId,
    searchValue,
    visitStatusFilter,
    handleClassroomChange,
    handleSearchChange,
    handleVisitStatusChange,
    detailRow,
    selectedRow,
    recordSession,
    handleCloseDetail,
    handleDetailRecord,
    handleCloseRecord,
  };
};
