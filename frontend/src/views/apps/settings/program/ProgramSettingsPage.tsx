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
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import { type GridColDef } from '@mui/x-data-grid';
import { alpha } from '@mui/material/styles';
import { AppSettingsDataGrid } from '@/@core/components/data-grid/AppListDataGrid';
import { AppFilterTextField } from '@/@core/components/form';
import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'react-toastify';

import httpClient from '@/@core/utils/http';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import Icon from '@/@core/components/icon';
import { authConfig } from '@/configs/auth';
import {
  useCreateProgram,
  useDeleteProgram,
  useDepartments,
  useImportPrograms,
  useLevels,
  usePrograms,
  useUpdateProgram,
  type ProgramImportResult,
  type ProgramItem,
  type ProgramPayload,
} from '@/hooks/queries/useDepartments';

import ProgramDeleteDialog from '@/components/dialogs/ProgramDeleteDialog';
import ProgramFormDialog from './ProgramFormDialog';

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

const isProgramActive = (status?: string | null) => status !== 'inactive';

const formatThaiDateTimeParts = (value?: string) => {
  if (!value) {
    return { date: '-', time: '' };
  }

  const date = new Date(value);

  return {
    date: new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium' }).format(date),
    time: new Intl.DateTimeFormat('th-TH', { timeStyle: 'short' }).format(date),
  };
};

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

const ProgramSettingsPage = () => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [openForm, setOpenForm] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramItem | null>(null);
  const [deletingProgram, setDeletingProgram] = useState<ProgramItem | null>(null);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importResult, setImportResult] = useState<ProgramImportResult | null>(null);
  const [isImportResultOpen, setIsImportResultOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data: programs = [], isLoading } = usePrograms();
  const { data: departments = [] } = useDepartments();
  const { data: levels = [] } = useLevels();
  const { mutate: createProgram, isPending: isCreating } = useCreateProgram();
  const { mutate: updateProgram, isPending: isUpdating } = useUpdateProgram();
  const { mutate: deleteProgram, isPending: isDeleting } = useDeleteProgram();
  const { mutate: importPrograms, isPending: isImporting } = useImportPrograms();

  const isSubmitting = isCreating || isUpdating;

  const filteredPrograms = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return programs.filter((program) => {
      const matchesSearch =
        !normalizedSearch ||
        program.name.toLowerCase().includes(normalizedSearch) ||
        program.programId.toLowerCase().includes(normalizedSearch) ||
        program.description?.toLowerCase().includes(normalizedSearch);

      const active = isProgramActive(program.status);
      const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? active : !active);
      const matchesDepartment = departmentFilter === 'all' || program.departmentId === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [programs, searchText, statusFilter, departmentFilter]);

  const handleOpenCreate = () => {
    setFormMode('create');
    setEditingProgram(null);
    setOpenForm(true);
  };

  const handleOpenEdit = (program: ProgramItem) => {
    setFormMode('edit');
    setEditingProgram(program);
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    if (isSubmitting) return;

    setOpenForm(false);
    setEditingProgram(null);
  };

  const handleSubmitForm = (payload: ProgramPayload) => {
    if (formMode === 'create') {
      createProgram(payload, {
        onSuccess: () => {
          toast.success(`เพิ่มสาขา ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถเพิ่มสาขาวิชาได้'));
        },
      });

      return;
    }

    if (!editingProgram?.id) return;

    updateProgram(
      { id: editingProgram.id, params: payload },
      {
        onSuccess: () => {
          toast.success(`อัปเดตสาขา ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
          setEditingProgram(null);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถอัปเดตสาขาวิชาได้'));
        },
      },
    );
  };

  const handleDelete = () => {
    if (!deletingProgram?.id) return;

    deleteProgram(deletingProgram.id, {
      onSuccess: () => {
        toast.success(`ลบสาขา ${deletingProgram.name} เรียบร้อยแล้ว`);
        setDeletingProgram(null);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, 'ไม่สามารถลบสาขาวิชาได้'));
      },
    });
  };

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloadingTemplate(true);
      const { data } = await httpClient.get(`${authConfig.programEndpoint}/download-template`, {
        responseType: 'arraybuffer',
      });

      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'program_template.xlsx';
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
    if (filteredPrograms.length === 0) {
      toast.warning('ไม่มีข้อมูลสาขาสำหรับส่งออก');
      return;
    }

    try {
      setIsExporting(true);
      const XLSX = await import('xlsx');
      const worksheet = XLSX.utils.json_to_sheet(
        filteredPrograms.map((program) => ({
          รหัสสาขา: program.programId,
          ชื่อสาขา: program.name,
          รหัสแผนก: program.department?.departmentId ?? '',
          รหัสระดับ: program.level?.levelId ?? '',
          คำอธิบาย: program.description ?? '',
          สถานะ: isProgramActive(program.status) ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
        })),
      );
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'สาขาวิชา');
      XLSX.writeFile(workbook, `programs_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถส่งออกข้อมูลสาขาได้'));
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

      importPrograms(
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
            toast.error(getErrorMessage(error, 'ไม่สามารถนำเข้าข้อมูลสาขาได้'));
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
      headerName: 'สาขาวิชา',
      flex: 0.32,
      minWidth: 280,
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
            {row.programId || '—'}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'relations',
      headerName: 'แผนก / ระดับ',
      flex: 0.19,
      minWidth: 190,
      sortable: false,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant='body2'>{row.department?.name || 'ไม่ระบุแผนก'}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {row.level?.levelName || 'ไม่ระบุระดับชั้น'}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'usage',
      headerName: 'การใช้งาน',
      flex: 0.17,
      minWidth: 175,
      sortable: false,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant='body2'>นักเรียน {row._count?.student ?? 0} คน</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='caption' color='text.secondary'>
              ห้อง {row._count?.classroom ?? 0}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              ครู {row._count?.teacher ?? 0}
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
        const active = isProgramActive(row.status);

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
      minWidth: 165,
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
        const linkedRecords =
          (row._count?.student ?? 0) +
          (row._count?.classroom ?? 0) +
          (row._count?.teacher ?? 0) +
          (row._count?.course ?? 0) +
          (row._count?.levelClassroom ?? 0);

        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title='แก้ไขสาขา'>
              <Button
                id={`edit-program-${row.id}`}
                aria-label='แก้ไขสาขาวิชา'
                size='small'
                variant='text'
                color='primary'
                sx={{ minWidth: 0, p: 1 }}
                onClick={() => handleOpenEdit(row)}
              >
                <Icon icon='tabler:pencil' fontSize='1.1rem' />
              </Button>
            </Tooltip>

            <Tooltip title={linkedRecords > 0 ? 'ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่' : 'ลบสาขา'}>
              <span>
                <Button
                  id={`delete-program-${row.id}`}
                  aria-label='ลบสาขาวิชา'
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
                    setDeletingProgram(row);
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
              title='จัดการสาขาวิชา'
              slotProps={{ title: { component: 'h1', variant: 'h5' } }}
              action={
                <Button
                  id='add-program-button'
                  variant='contained'
                  startIcon={<Icon icon='tabler:plus' />}
                  onClick={handleOpenCreate}
                >
                  เพิ่มสาขาวิชา
                </Button>
              }
            />

            <CardContent>
              <Grid container spacing={3} sx={{ mb: 5 }}>
                <Grid size={{ xs: 12, md: 5 }}>
                  <AppFilterTextField
                    id='program-search'
                    fullWidth
                    label='ค้นหาสาขา'
                    placeholder='พิมพ์ชื่อสาขา รหัสสาขา หรือคำอธิบาย'
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 3.5 }}>
                  <AppFilterTextField
                    id='program-department-filter'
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
                  </AppFilterTextField>
                </Grid>
                <Grid size={{ xs: 12, md: 3.5 }}>
                  <AppFilterTextField
                    id='program-status-filter'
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
                  แสดง {filteredPrograms.length} จาก {programs.length} รายการ
                </Typography>
                <Box id='program-list-tools-surface' sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <Button
                    id='download-program-template-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-download' />}
                    disabled={isDownloadingTemplate || isImporting || isExporting}
                    onClick={handleDownloadTemplate}
                  >
                    ดาวน์โหลดแบบฟอร์ม
                  </Button>
                  <Button
                    id='import-program-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-import' />}
                    disabled={isImporting || isDownloadingTemplate || isExporting}
                    onClick={handleImportClick}
                  >
                    นำเข้า Excel
                  </Button>
                  <Button
                    id='export-program-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-export' />}
                    disabled={isExporting || isImporting || isDownloadingTemplate || !filteredPrograms.length}
                    onClick={handleExport}
                  >
                    ส่งออก Excel
                  </Button>
                </Box>
              </Box>
              <AppSettingsDataGrid
                autoHeight
                rows={filteredPrograms}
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
      <ProgramFormDialog
        open={openForm}
        mode={formMode}
        initialData={editingProgram}
        departments={departments}
        levels={levels}
        isSubmitting={isSubmitting}
        onClose={handleCloseForm}
        onSubmit={handleSubmitForm}
      />
      <ProgramDeleteDialog
        open={Boolean(deletingProgram)}
        program={deletingProgram}
        isDeleting={isDeleting}
        onClose={() => setDeletingProgram(null)}
        onConfirm={handleDelete}
      />
      <Dialog open={isImportResultOpen} fullWidth maxWidth='sm' onClose={() => setIsImportResultOpen(false)}>
        <DialogTitle>ผลการนำเข้าข้อมูลสาขา</DialogTitle>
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
            id='close-program-import-result-button'
            variant='contained'
            onClick={() => setIsImportResultOpen(false)}
          >
            ปิด
          </Button>
        </DialogActions>
      </Dialog>
      <input ref={fileInputRef} hidden type='file' accept='.xlsx' onChange={handleImportFile} />
    </>
  );
};

export default ProgramSettingsPage;
