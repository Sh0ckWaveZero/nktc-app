'use client';

import { memo, useCallback, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Grid from '@mui/material/Grid';
import HomeOutline from 'mdi-material-ui/HomeOutline';
import PencilOutline from 'mdi-material-ui/PencilOutline';
import EyeOutline from 'mdi-material-ui/EyeOutline';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import AppListDataGrid from '@/@core/components/data-grid/AppListDataGrid';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { AppListCard, AppListCardHeader, type ListSummaryItem } from '@/@core/components/list-page';
import TableHeader from '@/views/apps/visit/list/TableHeader';
import VisitDetailDialog from '@/views/apps/visit/list/VisitDetailDialog';
import VisitFormDialog from '@/views/apps/visit/list/VisitFormDialog';
import { useAuth } from '@/hooks/useAuth';
import { type TeacherVisitStudentRow, useTeacherVisitStudents } from '@/hooks/queries/useVisits';
import { sortStudentsByStudentId } from '@/utils/student-sort';

// ── Utilities ─────────────────────────────────────────────────────────────────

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

// ── Cell components ───────────────────────────────────────────────────────────

const VisitStatusChip = memo(({ row }: { row: TeacherVisitStudentRow }) =>
  row.visitStatus === 'recorded' ? (
    <Typography variant='body2'>บันทึกแล้ว</Typography>
  ) : (
    <Chip
      id={`visit-status-chip-${row.id}`}
      size='small'
      color='warning'
      label='รอบันทึก'
      sx={{ color: 'common.black' }}
    />
  ),
);

VisitStatusChip.displayName = 'VisitStatusChip';

const VisitImagePreviewCell = memo(({ row }: { row: TeacherVisitStudentRow }) => {
  if (!row.images.filter(Boolean).length) {
    return <Typography variant='body2'>-</Typography>;
  }
  return (
    <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
      {row.images
        .filter(Boolean)
        .slice(0, 3)
        .map((image, index) => (
          <Box
            key={`${row.id}-image-${index}`}
            component='img'
            src={image}
            alt={`รูปเยี่ยมบ้าน ${row.fullName} รูปที่ ${index + 1}`}
            sx={{
              width: 48,
              height: 36,
              borderRadius: 1.5,
              objectFit: 'cover',
            }}
          />
        ))}
    </Stack>
  );
});

VisitImagePreviewCell.displayName = 'VisitImagePreviewCell';

// ── Page ──────────────────────────────────────────────────────────────────────

const VisitListPage = () => {
  const theme = useTheme();
  const isTabletDown = useMediaQuery(theme.breakpoints.down('lg'));
  const { user, loading, isInitialized } = useAuth();

  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [visitStatusFilter, setVisitStatusFilter] = useState<'all' | 'recorded' | 'pending'>('all');
  const [detailRow, setDetailRow] = useState<TeacherVisitStudentRow | null>(null);
  const [selectedRow, setSelectedRow] = useState<TeacherVisitStudentRow | null>(null);
  // Bumped on every open so the form starts fresh, but not on close so the exit transition still plays
  const [recordSession, setRecordSession] = useState(0);

  const handleClassroomChange = useCallback((value: { id: string; name: string } | null) => {
    setSelectedClassroomId(value?.id ?? null);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  const handleVisitStatusChange = useCallback((value: 'all' | 'recorded' | 'pending') => {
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
  const advisorClassroomIds = useMemo(() => {
    const teacherOnClassroom = Array.isArray(user?.teacherOnClassroom) ? user.teacherOnClassroom : [];
    return teacherOnClassroom
      .map(getAdvisorClassroomId)
      .filter((classroomId): classroomId is string => Boolean(classroomId));
  }, [user?.teacherOnClassroom]);
  const hasAdvisorClassrooms = advisorClassroomIds.length > 0;

  const { data: advisorStudents = [], isLoading } = useTeacherVisitStudents(undefined, {
    enabled: Boolean(isInitialized && !loading && isTeacher),
    advisorClassroomIds,
  });

  const classroomOptions = useMemo(() => {
    const classroomMap = new Map<string, { id: string; name: string }>();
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

  const summaryItems = useMemo<ListSummaryItem[]>(() => {
    const recordedCount = filteredRows.filter((row) => row.visitStatus === 'recorded').length;
    const pendingCount = filteredRows.length - recordedCount;
    return [
      { label: 'บันทึกแล้ว', value: recordedCount },
      { label: 'รอบันทึก', value: pendingCount },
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
        flex: 0.14,
        minWidth: 130,
        field: 'actions',
        headerName: 'การดำเนินการ',
        sortable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <Stack
            id={`visit-actions-${row.id}`}
            direction='row'
            sx={{ alignItems: 'center', justifyContent: 'center', gap: 0.75, width: '100%' }}
          >
            <Tooltip title='ดูข้อมูล'>
              <IconButton
                id={`visit-view-button-${row.id}`}
                size='small'
                aria-label={`ดูข้อมูล ${row.fullName}`}
                onClick={() => handleOpenDetail(row)}
              >
                <EyeOutline fontSize='small' />
              </IconButton>
            </Tooltip>
            <Tooltip title={row.visitId ? 'แก้ไขบันทึก' : 'บันทึกเยี่ยมบ้าน'}>
              <IconButton
                id={`visit-action-button-${row.id}`}
                size='small'
                color='primary'
                aria-label={`${row.visitId ? 'แก้ไขบันทึก' : 'บันทึกเยี่ยมบ้าน'} ${row.fullName}`}
                onClick={() => handleOpenRecord(row)}
              >
                {row.visitId ? <PencilOutline fontSize='small' /> : <HomeOutline fontSize='small' />}
              </IconButton>
            </Tooltip>
          </Stack>
        ),
      },
    ],
    [handleOpenDetail, handleOpenRecord],
  );

  return (
    <Grid container spacing={{ xs: 3, md: 5 }} id='visit-list-page-container'>
      <Grid size={12}>
        <AppListCard id='visit-list-card'>
          <AppListCardHeader
            id='visit-list-header'
            title='เยี่ยมบ้านนักเรียน'
            count={filteredRows.length}
            countUnit='คน'
            summaryItems={summaryItems}
          />

          {!isTeacher ? (
            <Box sx={{ px: { xs: 3, sm: 4, lg: 5 }, pb: { xs: 3, sm: 4 } }}>
              <Alert severity='info' id='visit-list-role-alert'>
                หน้านี้สำหรับครูที่ปรึกษาเท่านั้น
              </Alert>
            </Box>
          ) : !hasAdvisorClassrooms ? (
            <Box sx={{ px: { xs: 3, sm: 4, lg: 5 }, pb: { xs: 3, sm: 4 } }}>
              <Alert severity='warning' id='visit-list-classroom-alert'>
                ยังไม่พบห้องที่คุณเป็นครูที่ปรึกษาในหน้าตั้งค่าบัญชี กรุณาตรวจสอบหัวข้อครูที่ปรึกษาระดับชั้นก่อนใช้งานหน้านี้
              </Alert>
            </Box>
          ) : (
            <>
              <TableHeader
                classroomOptions={classroomOptions}
                selectedClassroomId={selectedClassroomId}
                searchValue={searchValue}
                visitStatusFilter={visitStatusFilter}
                onClassroomChange={handleClassroomChange}
                onSearchChange={handleSearchChange}
                onVisitStatusChange={handleVisitStatusChange}
              />

              <Box
                id='visit-list-datagrid-container'
                sx={{ px: { xs: 1.5, sm: 2.5, lg: 3 }, pb: { xs: 2.5, sm: 3.5 } }}
              >
                <AppListDataGrid
                  autoHeight
                  rows={filteredRows}
                  columns={columns as GridColDef[]}
                  loading={loading || isLoading}
                  disableRowSelectionOnClick
                  disableColumnMenu
                  getRowHeight={() => 'auto'}
                  pageSizeOptions={[10, 25, 50]}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: isTabletDown ? 10 : 25, page: 0 },
                    },
                  }}
                  slots={{
                    noRowsOverlay: CustomNoRowsOverlay,
                  }}
                  localeText={{
                    ...THAI_GRID_PAGINATION,
                    noRowsLabel: 'ไม่พบข้อมูลนักเรียนที่อยู่ในความดูแล',
                  }}
                  sx={{
                    '& .MuiDataGrid-main': { minHeight: 420 },
                    '& .MuiDataGrid-cell': { px: isTabletDown ? 1.5 : 2.5, py: 1.75 },
                    '& .MuiDataGrid-columnHeader': { px: isTabletDown ? 1.5 : 2.5 },
                  }}
                />
              </Box>
            </>
          )}
        </AppListCard>
      </Grid>

      <VisitDetailDialog
        open={Boolean(detailRow)}
        row={detailRow}
        onClose={handleCloseDetail}
        onRecord={handleDetailRecord}
      />

      <VisitFormDialog key={recordSession} open={Boolean(selectedRow)} row={selectedRow} onClose={handleCloseRecord} />
    </Grid>
  );
};

export default VisitListPage;
