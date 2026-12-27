'use client';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { type GridColDef } from '@mui/x-data-grid';
import { alpha } from '@mui/material/styles';
import { AppSettingsDataGrid } from '@/@core/components/data-grid/AppListDataGrid';
import { AppFilterTextField } from '@/@core/components/form';
import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'react-toastify';

import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import Icon from '@/@core/components/icon';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import {
  useClassrooms,
  useCreateClassroom,
  useDeleteClassroom,
  useImportClassrooms,
  useUpdateClassroom,
  type ClassroomImportResult,
  type ClassroomItem,
  type ClassroomPayload,
} from '@/hooks/queries/useClassrooms';
import { useDepartments, useLevels, usePrograms } from '@/hooks/queries/useDepartments';
import { usePromoteStudents, usePromotePreview } from '@/hooks/queries/useStudents';

import ClassroomDeleteDialog from '@/components/dialogs/ClassroomDeleteDialog';
import ClassroomFormDialog from './ClassroomFormDialog';
import ClassroomPromotionDialog from './ClassroomPromotionDialog';

const STATUS_OPTIONS = [
  { value: 'all', label: 'ทุกสถานะ' },
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
] as const;

const getErrorMessage = (error: any, fallback: string) => {
  if (typeof error?.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  if (typeof error?.message === 'string') {
    return error.message;
  }

  return fallback;
};

const isClassroomActive = (status?: string | null) => status !== 'inactive';

const THAI_DATE_FORMAT = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium' });
const THAI_TIME_FORMAT = new Intl.DateTimeFormat('th-TH', { timeStyle: 'short' });

const formatThaiDateTimeParts = (value?: string) => {
  if (!value) {
    return { date: '-', time: '' };
  }

  const date = new Date(value);

  return {
    date: THAI_DATE_FORMAT.format(date),
    time: THAI_TIME_FORMAT.format(date),
  };
};

const getLinkedRecords = (classroom: ClassroomItem) =>
  (classroom._count?.student ?? 0) +
  (classroom._count?.teachers ?? 0) +
  (classroom._count?.course ?? 0) +
  (classroom._count?.reportCheckIn ?? 0) +
  (classroom._count?.activityCheckInReport ?? 0) +
  (classroom._count?.levelClassrooms ?? 0);

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== 'string') {
        reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
        return;
      }

      const [, base64] = result.split(',');
      resolve(base64 || '');
    };

    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
    reader.readAsDataURL(file);
  });

const ClassroomSettingsPage = () => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [programFilter, setProgramFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [openForm, setOpenForm] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState<ClassroomItem | null>(null);
  const [deletingClassroom, setDeletingClassroom] = useState<ClassroomItem | null>(null);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importResult, setImportResult] = useState<ClassroomImportResult | null>(null);
  const [isImportResultOpen, setIsImportResultOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data: classrooms = [], isLoading } = useClassrooms();
  const { data: departments = [] } = useDepartments();
  const { data: programs = [] } = usePrograms();
  const { data: levels = [] } = useLevels();
  const { mutate: createClassroom, isPending: isCreating } = useCreateClassroom();
  const { mutate: updateClassroom, isPending: isUpdating } = useUpdateClassroom();
  const { mutate: deleteClassroom, isPending: isDeleting } = useDeleteClassroom();
  const { mutate: importClassrooms, isPending: isImporting } = useImportClassrooms();
  const { mutate: promoteStudents, isPending: isPromoting } = usePromoteStudents();

  const [openPromote, setOpenPromote] = useState(false);
  const [promoteSource, setPromoteSource] = useState<ClassroomItem | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<ClassroomItem | null>(null);

  const { data: promotePreview, isFetching: isLoadingPreview } = usePromotePreview(promoteSource?.id ?? '');

  const isSubmitting = isCreating || isUpdating;

  const availablePrograms = useMemo(() => {
    if (departmentFilter === 'all') {
      return programs;
    }

    return programs.filter((program) => !program.departmentId || program.departmentId === departmentFilter);
  }, [departmentFilter, programs]);

  const filteredClassrooms = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return classrooms.filter((classroom) => {
      const matchesSearch =
        !normalizedSearch ||
        classroom.name.toLowerCase().includes(normalizedSearch) ||
        classroom.classroomId.toLowerCase().includes(normalizedSearch) ||
        classroom.description?.toLowerCase().includes(normalizedSearch) ||
        classroom.department?.name?.toLowerCase().includes(normalizedSearch) ||
        classroom.program?.name?.toLowerCase().includes(normalizedSearch) ||
        classroom.level?.levelName?.toLowerCase().includes(normalizedSearch);

      const active = isClassroomActive(classroom.status);
      const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? active : !active);
      const matchesDepartment = departmentFilter === 'all' || classroom.departmentId === departmentFilter;
      const matchesProgram =
        programFilter === 'all' ||
        classroom.programId === programFilter ||
        classroom.levelClassrooms?.some((lc) => lc.programId === programFilter) === true;
      const matchesLevel =
        levelFilter === 'all' ||
        classroom.levelId === levelFilter ||
        classroom.levelClassrooms?.some((lc) => lc.levelId === levelFilter) === true;

      return matchesSearch && matchesStatus && matchesDepartment && matchesProgram && matchesLevel;
    });
  }, [classrooms, departmentFilter, levelFilter, programFilter, searchText, statusFilter]);

  const handleOpenPromote = () => {
    setPromoteSource(null);
    setPromoteTarget(null);
    setOpenPromote(true);
  };

  const handleConfirmPromote = () => {
    if (!promoteSource || !promoteTarget) return;

    promoteStudents(
      { sourceClassroomId: promoteSource.id, targetClassroomId: promoteTarget.id },
      {
        onSuccess: (result) => {
          toast.success(
            `เลื่อนชั้นสำเร็จ: ย้ายนักเรียน ${result.promoted} คน จาก "${result.sourceClassroom}" → "${result.targetClassroom}"`,
          );
          setOpenPromote(false);
        },
        onError: (error: any) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถเลื่อนชั้นได้'));
        },
      },
    );
  };

  const handleOpenCreate = () => {
    setFormMode('create');
    setEditingClassroom(null);
    setOpenForm(true);
  };

  const handleOpenEdit = (classroom: ClassroomItem) => {
    setFormMode('edit');
    setEditingClassroom(classroom);
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    if (isSubmitting) return;

    setOpenForm(false);
    setEditingClassroom(null);
  };

  const handleSubmitForm = (payload: ClassroomPayload) => {
    if (formMode === 'create') {
      createClassroom(payload, {
        onSuccess: () => {
          toast.success(`เพิ่มห้องเรียน ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถเพิ่มห้องเรียนได้'));
        },
      });

      return;
    }

    if (!editingClassroom?.id) return;

    updateClassroom(
      { id: editingClassroom.id, params: payload },
      {
        onSuccess: () => {
          toast.success(`อัปเดตห้องเรียน ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
          setEditingClassroom(null);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถอัปเดตห้องเรียนได้'));
        },
      },
    );
  };

  const handleDelete = () => {
    if (!deletingClassroom?.id) return;

    deleteClassroom(deletingClassroom.id, {
      onSuccess: () => {
        toast.success(`ลบห้องเรียน ${deletingClassroom.name} เรียบร้อยแล้ว`);
        setDeletingClassroom(null);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, 'ไม่สามารถลบห้องเรียนได้'));
      },
    });
  };

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloadingTemplate(true);
      const { data } = await httpClient.get(`${authConfig.classroomEndpoint}/download-template`, {
        responseType: 'arraybuffer',
      });

      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'classroom_template.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถดาวน์โหลดแบบฟอร์มได้'));
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleExport = async () => {
    if (filteredClassrooms.length === 0) {
      toast.warning('ไม่มีข้อมูลห้องเรียนสำหรับส่งออก');
      return;
    }

    try {
      setIsExporting(true);
      const XLSX = await import('xlsx');
      const worksheet = XLSX.utils.json_to_sheet(
        filteredClassrooms.map((classroom) => ({
          รหัสห้องเรียน: classroom.classroomId,
          ชื่อห้องเรียน: classroom.name,
          รหัสสาขา: classroom.program?.programId ?? '',
          รหัสแผนก: classroom.department?.departmentId ?? '',
          รหัสระดับ: classroom.level?.levelId ?? '',
          คำอธิบาย: classroom.description ?? '',
          สถานะ: isClassroomActive(classroom.status) ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
        })),
      );
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'ห้องเรียน');
      XLSX.writeFile(workbook, `classrooms_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถส่งออกข้อมูลห้องเรียนได้'));
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = '';

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith('.xlsx')) {
      toast.error('รองรับเฉพาะไฟล์ .xlsx');
      return;
    }

    try {
      const file = await fileToBase64(selectedFile);

      importClassrooms(
        { file },
        {
          onSuccess: (result) => {
            setImportResult(result);
            setIsImportResultOpen(true);

            if (result.failed > 0 || result.imported === 0) {
              toast.warning(result.message);
              return;
            }

            toast.success(result.message);
          },
          onError: (error) => {
            toast.error(getErrorMessage(error, 'ไม่สามารถนำเข้าข้อมูลห้องเรียนได้'));
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถอ่านไฟล์นำเข้าได้'));
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'ห้องเรียน',
      flex: 0.31,
      minWidth: 260,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1.5, width: '100%' }}>
          <Typography
            variant='body2'
            sx={{
              fontWeight: 500,
              color: 'text.primary',
              lineHeight: 1.45,
              whiteSpace: 'normal',
              overflowWrap: 'anywhere',
            }}
          >
            {row.name || '-'}
          </Typography>
          <Typography variant='caption' sx={{ fontFamily: 'monospace' }}>
            {row.classroomId || '—'}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'structure',
      headerName: 'แผนก สาขา และระดับ',
      flex: 0.23,
      minWidth: 200,
      sortable: false,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant='body2'>{row.department?.name || 'ไม่ระบุแผนก'}</Typography>
          <Typography variant='caption'>{row.program?.name || 'ไม่ระบุสาขา'}</Typography>
          <Typography variant='caption'>{row.level?.levelName || 'ไม่ระบุระดับ'}</Typography>
        </Box>
      ),
    },
    {
      field: 'usage',
      headerName: 'การใช้งาน',
      flex: 0.18,
      minWidth: 160,
      sortable: false,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant='body2'>นักเรียน {row._count?.student ?? 0} คน</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='caption' color='text.secondary'>
              ครู {row._count?.teachers ?? 0}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              วิชา {row._count?.course ?? 0}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: 'status',
      headerName: 'สถานะ',
      flex: 0.12,
      minWidth: 120,
      renderCell: ({ row }) => {
        const active = isClassroomActive(row.status);

        return active ? (
          <Typography variant='body2'>เปิดใช้งาน</Typography>
        ) : (
          <Chip size='small' variant='outlined' label='ปิดใช้งาน' />
        );
      },
    },
    {
      field: 'updatedAt',
      headerName: 'อัปเดตล่าสุด',
      flex: 0.14,
      minWidth: 150,
      renderCell: ({ row }) => {
        const formatted = formatThaiDateTimeParts(row.updatedAt);

        return (
          <Box sx={{ py: 0.5 }}>
            <Typography variant='body2' color='text.secondary'>
              {formatted.date}
            </Typography>
            {formatted.time ? (
              <Typography variant='caption' color='text.secondary'>
                {formatted.time}
              </Typography>
            ) : null}
          </Box>
        );
      },
    },
    {
      field: 'actions',
      headerName: 'จัดการ',
      flex: 0.12,
      minWidth: 120,
      sortable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }) => {
        const linkedRecords = getLinkedRecords(row);

        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title='แก้ไขห้องเรียน'>
              <Button
                id={`edit-classroom-${row.id}`}
                aria-label='แก้ไขห้องเรียน'
                size='small'
                variant='text'
                color='primary'
                sx={{ minWidth: 0, p: 1 }}
                onClick={() => handleOpenEdit(row)}
              >
                <Icon icon='tabler:pencil' fontSize='1.1rem' />
              </Button>
            </Tooltip>

            <Tooltip title={linkedRecords > 0 ? 'ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่' : 'ลบห้องเรียน'}>
              <span>
                <Button
                  id={`delete-classroom-${row.id}`}
                  aria-label='ลบห้องเรียน'
                  size='small'
                  variant='text'
                  color='inherit'
                  sx={{
                    minWidth: 0,
                    p: 1,
                    color: 'text.secondary',
                    opacity: 1,
                    '&:hover':
                      linkedRecords > 0
                        ? { backgroundColor: 'transparent', color: 'text.secondary' }
                        : { color: 'error.main', backgroundColor: (theme) => alpha(theme.palette.error.main, 0.08) },
                  }}
                  aria-disabled={linkedRecords > 0}
                  onClick={() => {
                    if (linkedRecords > 0) return;
                    setDeletingClassroom(row);
                  }}
                >
                  <Icon icon='tabler:trash' fontSize='1.1rem' />
                </Button>
              </span>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  return (
    <>
      <Grid container spacing={6}>
        <Grid size={12}>
          <Card>
            <CardHeader
              title='จัดการห้องเรียน'
              slotProps={{ title: { component: 'h1', variant: 'h5' } }}
              action={
                <Button
                  id='add-classroom-button'
                  variant='contained'
                  startIcon={<Icon icon='tabler:plus' />}
                  onClick={handleOpenCreate}
                >
                  เพิ่มห้องเรียน
                </Button>
              }
            />

            <CardContent>
              <Grid container spacing={3} sx={{ mb: 5 }}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <AppFilterTextField
                    id='classroom-search'
                    fullWidth
                    label='ค้นหาห้องเรียน'
                    placeholder='พิมพ์ชื่อห้องเรียน รหัส หรือคำอธิบาย'
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                  <AppFilterTextField
                    id='classroom-department-filter'
                    select
                    fullWidth
                    label='แผนก'
                    value={departmentFilter}
                    onChange={(event) => {
                      const nextDepartment = event.target.value;
                      setDepartmentFilter(nextDepartment);
                      setProgramFilter('all');
                    }}
                  >
                    <MenuItem value='all'>ทุกแผนก</MenuItem>
                    {departments.map((department) => (
                      <MenuItem key={department.id} value={department.id}>
                        {department.name}
                      </MenuItem>
                    ))}
                  </AppFilterTextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                  <AppFilterTextField
                    id='classroom-program-filter'
                    select
                    fullWidth
                    label='สาขา'
                    value={programFilter}
                    onChange={(event) => setProgramFilter(event.target.value)}
                  >
                    <MenuItem value='all'>ทุกสาขา</MenuItem>
                    {availablePrograms.map((program) => (
                      <MenuItem key={program.id} value={program.id}>
                        {program.name}
                      </MenuItem>
                    ))}
                  </AppFilterTextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                  <AppFilterTextField
                    id='classroom-level-filter'
                    select
                    fullWidth
                    label='ระดับชั้น'
                    value={levelFilter}
                    onChange={(event) => setLevelFilter(event.target.value)}
                  >
                    <MenuItem value='all'>ทุกระดับ</MenuItem>
                    {levels.map((level) => (
                      <MenuItem key={level.id} value={level.id}>
                        {level.levelName}
                      </MenuItem>
                    ))}
                  </AppFilterTextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                  <AppFilterTextField
                    id='classroom-status-filter'
                    select
                    fullWidth
                    label='สถานะ'
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as 'all' | 'active' | 'inactive')}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </AppFilterTextField>
                </Grid>
              </Grid>

              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  mb: 2,
                }}
              >
                <Typography variant='body2'>
                  แสดง {filteredClassrooms.length} จาก {classrooms.length} รายการ
                </Typography>
                <Box id='classroom-list-tools-surface' sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <Button
                    id='promote-students-button'
                    size='small'
                    startIcon={<Icon icon='tabler:arrow-up' />}
                    disabled={isImporting || isDownloadingTemplate || isExporting || isPromoting}
                    onClick={handleOpenPromote}
                  >
                    เลื่อนชั้นนักเรียน
                  </Button>
                  <Button
                    id='download-classroom-template-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-download' />}
                    disabled={isDownloadingTemplate || isImporting || isExporting}
                    onClick={handleDownloadTemplate}
                  >
                    ดาวน์โหลดแบบฟอร์ม
                  </Button>
                  <Button
                    id='import-classroom-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-import' />}
                    disabled={isImporting || isDownloadingTemplate || isExporting}
                    onClick={handleImportClick}
                  >
                    นำเข้า Excel
                  </Button>
                  <Button
                    id='export-classroom-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-export' />}
                    disabled={isExporting || isImporting || isDownloadingTemplate || !filteredClassrooms.length}
                    onClick={handleExport}
                  >
                    ส่งออก Excel
                  </Button>
                </Box>
              </Box>
              <AppSettingsDataGrid
                autoHeight
                rows={filteredClassrooms}
                columns={columns}
                loading={isLoading}
                getRowHeight={() => 'auto'}
                disableRowSelectionOnClick
                disableColumnMenu
                hideFooterSelectedRowCount
                slots={{
                  noRowsOverlay: CustomNoRowsOverlay,
                }}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                pageSizeOptions={[10, 25, 50]}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <ClassroomFormDialog
        open={openForm}
        mode={formMode}
        initialData={editingClassroom}
        departments={departments}
        programs={programs}
        levels={levels}
        isSubmitting={isSubmitting}
        onClose={handleCloseForm}
        onSubmit={handleSubmitForm}
      />
      <ClassroomDeleteDialog
        open={Boolean(deletingClassroom)}
        classroom={deletingClassroom}
        isDeleting={isDeleting}
        onClose={() => setDeletingClassroom(null)}
        onConfirm={handleDelete}
      />
      <Dialog
        id='import-result-dialog'
        open={isImportResultOpen}
        fullWidth
        maxWidth='sm'
        onClose={() => setIsImportResultOpen(false)}
      >
        <DialogTitle>ผลการนำเข้าข้อมูลห้องเรียน</DialogTitle>
        <DialogContent>
          {importResult && (
            <>
              <Alert
                severity={importResult.failed > 0 || importResult.imported === 0 ? 'warning' : 'success'}
                sx={{ mb: 4 }}
              >
                <AlertTitle>
                  {importResult.failed > 0 || importResult.imported === 0 ? 'นำเข้าเสร็จบางส่วน' : 'นำเข้าสำเร็จ'}
                </AlertTitle>
                {importResult.message}
              </Alert>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
                  gap: 2,
                  mb: 4,
                }}
              >
                <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    ทั้งหมด
                  </Typography>
                  <Typography variant='h6'>{importResult.total}</Typography>
                </Box>
                <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    สำเร็จ
                  </Typography>
                  <Typography variant='h6'>{importResult.imported}</Typography>
                </Box>
                <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    อัปเดต
                  </Typography>
                  <Typography variant='h6'>{importResult.updated}</Typography>
                </Box>
                <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    ไม่สำเร็จ
                  </Typography>
                  <Typography variant='h6'>{importResult.failed}</Typography>
                </Box>
              </Box>

              {importResult.errors.length > 0 && (
                <Box>
                  <Typography variant='subtitle2' sx={{ mb: 2 }}>
                    รายการที่นำเข้าไม่สำเร็จ
                  </Typography>
                  <Box
                    sx={{
                      maxHeight: 260,
                      overflowY: 'auto',
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                      borderRadius: 1,
                    }}
                  >
                    <List disablePadding dense>
                      {importResult.errors.map((error) => (
                        <ListItem key={`${error.row}-${error.message}`} divider>
                          <ListItemText primary={`แถว ${error.row}`} secondary={error.message} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </Box>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5, pt: 1 }}>
          <Button
            id='close-classroom-import-result-button'
            variant='contained'
            onClick={() => setIsImportResultOpen(false)}
          >
            ปิด
          </Button>
        </DialogActions>
      </Dialog>
      <ClassroomPromotionDialog
        open={openPromote}
        classrooms={classrooms}
        promoteSource={promoteSource}
        promoteTarget={promoteTarget}
        promotePreview={promotePreview}
        isLoadingPreview={isLoadingPreview}
        isPromoting={isPromoting}
        onSourceChange={(value) => {
          setPromoteSource(value);
          if (promoteTarget?.id === value?.id) setPromoteTarget(null);
        }}
        onTargetChange={setPromoteTarget}
        onConfirm={handleConfirmPromote}
        onCancel={() => setOpenPromote(false)}
      />
      <input
        id='classroom-import-file'
        ref={fileInputRef}
        hidden
        type='file'
        accept='.xlsx'
        onChange={handleImportFile}
      />
    </>
  );
};

export default ClassroomSettingsPage;
