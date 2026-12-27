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
  useCreateDepartment,
  useDeleteDepartment,
  useDepartments,
  useImportDepartments,
  useUpdateDepartment,
  type DepartmentImportResult,
  type DepartmentItem,
  type DepartmentPayload,
} from '@/hooks/queries/useDepartments';

import DepartmentDeleteDialog from '@/components/dialogs/DepartmentDeleteDialog';
import DepartmentFormDialog from './DepartmentFormDialog';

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

const isDepartmentActive = (status?: string | null) => status !== 'inactive';

const formatThaiDateTime = (value?: string) => {
  if (!value) return '-';

  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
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

const DepartmentSettingsPage = () => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [openForm, setOpenForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<DepartmentItem | null>(null);
  const [deletingDepartment, setDeletingDepartment] = useState<DepartmentItem | null>(null);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importResult, setImportResult] = useState<DepartmentImportResult | null>(null);
  const [isImportResultOpen, setIsImportResultOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data: departments = [], isLoading } = useDepartments();
  const { mutate: createDepartment, isPending: isCreating } = useCreateDepartment();
  const { mutate: updateDepartment, isPending: isUpdating } = useUpdateDepartment();
  const { mutate: deleteDepartment, isPending: isDeleting } = useDeleteDepartment();
  const { mutate: importDepartments, isPending: isImporting } = useImportDepartments();

  const isSubmitting = isCreating || isUpdating;

  const filteredDepartments = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return departments.filter((department) => {
      const matchesSearch =
        !normalizedSearch ||
        department.name.toLowerCase().includes(normalizedSearch) ||
        department.departmentId?.toLowerCase().includes(normalizedSearch) ||
        department.description?.toLowerCase().includes(normalizedSearch);

      const active = isDepartmentActive(department.status);
      const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? active : !active);

      return matchesSearch && matchesStatus;
    });
  }, [departments, searchText, statusFilter]);

  const handleOpenCreate = () => {
    setFormMode('create');
    setEditingDepartment(null);
    setOpenForm(true);
  };

  const handleOpenEdit = (department: DepartmentItem) => {
    setFormMode('edit');
    setEditingDepartment(department);
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    if (isSubmitting) return;

    setOpenForm(false);
    setEditingDepartment(null);
  };

  const handleSubmitForm = (payload: DepartmentPayload) => {
    if (formMode === 'create') {
      createDepartment(payload, {
        onSuccess: () => {
          toast.success(`เพิ่มแผนก ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถเพิ่มแผนกวิชาได้'));
        },
      });

      return;
    }

    if (!editingDepartment?.id) return;

    updateDepartment(
      { id: editingDepartment.id, params: payload },
      {
        onSuccess: () => {
          toast.success(`อัปเดตแผนก ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
          setEditingDepartment(null);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถอัปเดตแผนกวิชาได้'));
        },
      },
    );
  };

  const handleDelete = () => {
    if (!deletingDepartment?.id) return;

    deleteDepartment(deletingDepartment.id, {
      onSuccess: () => {
        toast.success(`ลบแผนก ${deletingDepartment.name} เรียบร้อยแล้ว`);
        setDeletingDepartment(null);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, 'ไม่สามารถลบแผนกวิชาได้'));
      },
    });
  };

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloadingTemplate(true);
      const { data } = await httpClient.get(`${authConfig.departmentEndpoint}/download-template`, {
        responseType: 'arraybuffer',
      });

      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'department_template.xlsx';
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
    if (filteredDepartments.length === 0) {
      toast.warning('ไม่มีข้อมูลแผนกสำหรับส่งออก');
      return;
    }

    try {
      setIsExporting(true);
      const XLSX = await import('xlsx');
      const worksheet = XLSX.utils.json_to_sheet(
        filteredDepartments.map((department) => ({
          รหัสแผนก: department.departmentId ?? '',
          ชื่อแผนก: department.name,
          คำอธิบาย: department.description ?? '',
          สถานะ: isDepartmentActive(department.status) ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
        })),
      );
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'แผนกวิชา');
      XLSX.writeFile(workbook, `departments_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถส่งออกข้อมูลแผนกได้'));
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

      importDepartments(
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
            toast.error(getErrorMessage(error, 'ไม่สามารถนำเข้าข้อมูลแผนกได้'));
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
      headerName: 'แผนกวิชา',
      flex: 0.3,
      minWidth: 260,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1.5 }}>
          <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.primary', lineHeight: 1.4 }}>
            {row.name || '-'}
          </Typography>
          <Typography variant='caption' sx={{ fontFamily: 'monospace' }}>
            {row.departmentId || '—'}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'description',
      headerName: 'รายละเอียด',
      flex: 0.28,
      minWidth: 220,
      renderCell: ({ row }) => (
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{
            display: '-webkit-box',
            overflow: 'hidden',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            lineHeight: 1.5,
          }}
        >
          {row.description || '-'}
        </Typography>
      ),
    },
    {
      field: 'usage',
      headerName: 'การใช้งาน',
      flex: 0.2,
      minWidth: 190,
      sortable: false,
      renderCell: ({ row }) => (
        <Box sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.6 }}>
          <Typography variant='body2'>สาขา {row._count?.program ?? 0} รายการ</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='caption' color='text.secondary'>
              {row._count?.classroom ?? 0} ห้อง
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {row._count?.student ?? 0} คน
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
        const active = isDepartmentActive(row.status);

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
      flex: 0.18,
      minWidth: 170,
      renderCell: ({ row }) => (
        <Typography variant='body2' color='text.secondary'>
          {formatThaiDateTime(row.updatedAt)}
        </Typography>
      ),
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
          (row._count?.teacher ?? 0) +
          (row._count?.student ?? 0) +
          (row._count?.program ?? 0) +
          (row._count?.classroom ?? 0);

        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title='แก้ไขแผนก'>
              <Button
                id={`edit-department-${row.id}`}
                aria-label='แก้ไขแผนกวิชา'
                size='small'
                variant='text'
                color='primary'
                sx={{ minWidth: 0, p: 1 }}
                onClick={() => handleOpenEdit(row)}
              >
                <Icon icon='tabler:pencil' fontSize='1.1rem' />
              </Button>
            </Tooltip>

            <Tooltip title={linkedRecords > 0 ? 'ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่' : 'ลบแผนก'}>
              <span>
                <Button
                  id={`delete-department-${row.id}`}
                  aria-label='ลบแผนกวิชา'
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
                    setDeletingDepartment(row);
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
              title='จัดการแผนกวิชา'
              slotProps={{ title: { component: 'h1', variant: 'h5' } }}
              action={
                <Button
                  id='add-department-button'
                  variant='contained'
                  startIcon={<Icon icon='tabler:plus' />}
                  onClick={handleOpenCreate}
                >
                  เพิ่มแผนกวิชา
                </Button>
              }
            />

            <CardContent>
              <Grid container spacing={3} sx={{ mb: 5 }}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <AppFilterTextField
                    id='department-search'
                    fullWidth
                    label='ค้นหาแผนก'
                    placeholder='พิมพ์ชื่อแผนก รหัสแผนก หรือคำอธิบาย'
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <AppFilterTextField
                    id='department-status-filter'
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
                  แสดง {filteredDepartments.length} จาก {departments.length} รายการ
                </Typography>
                <Box id='department-list-tools-surface' sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <Button
                    id='download-department-template-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-download' />}
                    disabled={isDownloadingTemplate || isImporting || isExporting}
                    onClick={handleDownloadTemplate}
                  >
                    ดาวน์โหลดแบบฟอร์ม
                  </Button>
                  <Button
                    id='import-department-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-import' />}
                    disabled={isImporting || isDownloadingTemplate || isExporting}
                    onClick={handleImportClick}
                  >
                    นำเข้า Excel
                  </Button>
                  <Button
                    id='export-department-button'
                    size='small'
                    startIcon={<Icon icon='tabler:file-export' />}
                    disabled={isExporting || isImporting || isDownloadingTemplate || !filteredDepartments.length}
                    onClick={handleExport}
                  >
                    ส่งออก Excel
                  </Button>
                </Box>
              </Box>
              <AppSettingsDataGrid
                autoHeight
                rows={filteredDepartments}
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

      <DepartmentFormDialog
        open={openForm}
        mode={formMode}
        initialData={editingDepartment}
        isSubmitting={isSubmitting}
        onClose={handleCloseForm}
        onSubmit={handleSubmitForm}
      />

      <DepartmentDeleteDialog
        open={Boolean(deletingDepartment)}
        department={deletingDepartment}
        isDeleting={isDeleting}
        onClose={() => setDeletingDepartment(null)}
        onConfirm={handleDelete}
      />

      <Dialog open={isImportResultOpen} fullWidth maxWidth='sm' onClose={() => setIsImportResultOpen(false)}>
        <DialogTitle>ผลการนำเข้าข้อมูลแผนก</DialogTitle>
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
                  <Typography variant='caption' color='text.secondary'>
                    ทั้งหมด
                  </Typography>
                  <Typography variant='h6'>{importResult.total}</Typography>
                </Box>
                <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
                  <Typography variant='caption' color='text.secondary'>
                    สำเร็จ
                  </Typography>
                  <Typography variant='h6'>{importResult.imported}</Typography>
                </Box>
                <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
                  <Typography variant='caption' color='text.secondary'>
                    อัปเดต
                  </Typography>
                  <Typography variant='h6'>{importResult.updated}</Typography>
                </Box>
                <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
                  <Typography variant='caption' color='text.secondary'>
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
            id='close-department-import-result-button'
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

export default DepartmentSettingsPage;
