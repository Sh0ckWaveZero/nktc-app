import Icon from '@/@core/components/icon';
import { FilterGrid } from '@/@core/components/filter-panel';
import {
  AppFilterTextField,
  AppFilterFormControl,
  AppFilterAutocomplete,
  AppFilterSelect,
} from '@/@core/components/form';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Grid from '@mui/material/Grid';
import { Close } from '@mui/icons-material';
import Link from 'next/link';
import { ChangeEvent, memo, useMemo, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface TableHeaderProps {
  classrooms: any;
  defaultClassroom: any;
  fullName: any;
  loading: boolean;
  loadingStudents: boolean;
  onHandleChange: (event: any, value: any) => void;
  onHandleChangeStudent: (event: any, value: any) => void;
  onHandleStudentId: (value: string) => void;
  onSearchChange: (event: any, value: any, reason: any) => void;
  onImportStudents: (file: File | null) => Promise<void>;
  onDownloadTemplate: () => Promise<void>;
  onExportStudents: () => Promise<void>;
  onBulkGraduate?: () => void;
  onBulkPromote?: () => void;
  onDeleteAll?: () => void;
  onStatusChange: (status: string) => void;
  studentStatus: string;
  studentId: string;
  students: any;
  canImportStudents: boolean;
  isImportingStudents: boolean;
  isDownloadingTemplate: boolean;
  isExportingStudents: boolean;
  isPromoting?: boolean;
  isDeleting?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

const TableHeader = memo((props: TableHeaderProps) => {
  const {
    classrooms = [],
    defaultClassroom,
    fullName,
    loading,
    loadingStudents,
    onHandleChange,
    onHandleChangeStudent,
    onHandleStudentId,
    onSearchChange,
    onImportStudents,
    onDownloadTemplate,
    onExportStudents,
    onBulkGraduate,
    onBulkPromote,
    onDeleteAll,
    onStatusChange,
    studentStatus,
    studentId,
    students = [],
    canImportStudents,
    isImportingStudents,
    isDownloadingTemplate,
    isExportingStudents,
    isPromoting,
    isDeleting,
  } = props;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sortedClassrooms = useMemo(
    () =>
      Array.isArray(classrooms)
        ? [...classrooms].sort((a: any, b: any) =>
            (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th'),
          )
        : [],
    [classrooms],
  );

  const getStudentLabel = (option: any) => {
    if (typeof option === 'string') return option;

    const account = option?.user?.account || option?.account;
    if (account) {
      const { title = '', firstName = '', lastName = '' } = account;
      const label = `${title}${firstName} ${lastName}`.trim();
      if (label) return label;
    }

    if (option?.fullName) {
      return `${option?.title || ''}${option.fullName}`;
    }

    return option?.studentId || option?.id || '';
  };

  const handleSelectImportFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    void onImportStudents(file);
    event.target.value = '';
  };

  return (
    <Grid
      id='student-list-table-header'
      container
      spacing={3}
      sx={{
        px: { xs: 3, sm: 4, lg: 5 },
        pb: { xs: 3, sm: 4 },
      }}
    >
      <Grid size={12}>
        <Box id='student-list-filter-surface'>
          <Box
            id='student-list-tools-surface'
            sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: 1, mb: 4 }}
          >
            {onBulkPromote && (
              <Button
                id='bulk-promote-button'
                size='small'
                startIcon={<Icon icon='tabler:arrow-up' />}
                disabled={isPromoting}
                onClick={onBulkPromote}
              >
                เลื่อนชั้นนักเรียน
              </Button>
            )}
            {onBulkGraduate && (
              <Button
                id='bulk-graduate-button'
                size='small'
                startIcon={<Icon icon='tabler:school' />}
                onClick={onBulkGraduate}
              >
                จบการศึกษาทั้งห้อง
              </Button>
            )}
            {canImportStudents && (
              <>
                <input ref={fileInputRef} hidden type='file' accept='.xlsx' onChange={handleFileChange} />
                <Button
                  id='download-student-template-button'
                  size='small'
                  startIcon={<Icon icon='tabler:file-download' />}
                  disabled={isImportingStudents || isDownloadingTemplate || isExportingStudents}
                  onClick={() => void onDownloadTemplate()}
                >
                  ดาวน์โหลดแบบฟอร์ม
                </Button>
                <Button
                  id='import-student-button'
                  size='small'
                  startIcon={<Icon icon='tabler:file-import' />}
                  disabled={isImportingStudents || isDownloadingTemplate || isExportingStudents}
                  onClick={handleSelectImportFile}
                >
                  นำเข้า Excel
                </Button>
                <Button
                  id='export-student-button'
                  size='small'
                  startIcon={<Icon icon='tabler:file-export' />}
                  disabled={isImportingStudents || isDownloadingTemplate || isExportingStudents || !students.length}
                  onClick={() => void onExportStudents()}
                >
                  ส่งออก Excel
                </Button>
              </>
            )}
            {onDeleteAll && (
              <Button
                id='delete-all-students-button'
                size='small'
                color='error'
                startIcon={<Icon icon='tabler:trash' />}
                disabled={isDeleting}
                onClick={onDeleteAll}
              >
                ลบนักเรียนทั้งห้อง
              </Button>
            )}
            <Button
              id='add-student-button'
              component={Link}
              href='/apps/student/add'
              variant='contained'
              startIcon={<Icon icon='tabler:plus' />}
            >
              เพิ่มนักเรียน
            </Button>
          </Box>

          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            <FilterGrid id='student-list-student-id-filter' size={{ xs: 12, md: 3 }}>
              <AppFilterTextField
                id='studentId'
                fullWidth
                label='รหัสนักเรียน'
                placeholder='เช่น 654230001'
                value={studentId}
                onChange={(e) => onHandleStudentId(e.target.value)}
                slotProps={{
                  input: {
                    endAdornment: studentId && (
                      <InputAdornment position='end'>
                        <IconButton
                          id='clear-student-id-button'
                          size='small'
                          edge='end'
                          onClick={() => onHandleStudentId('')}
                          aria-label='ล้างรหัสนักเรียน'
                        >
                          <Close fontSize='small' />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </FilterGrid>

            <FilterGrid id='student-list-student-name-filter' size={{ xs: 12, md: 3 }}>
              <AppFilterAutocomplete
                id='studentName'
                fullWidth
                disablePortal={false}
                value={fullName || null}
                options={Array.isArray(students) ? students : []}
                loading={loadingStudents}
                onInputChange={onSearchChange}
                onChange={(_, newValue: any) => onHandleChangeStudent(_, newValue)}
                sx={{
                  '& .MuiAutocomplete-clearIndicator': { visibility: fullName ? 'visible' : 'hidden' },
                }}
                getOptionLabel={getStudentLabel}
                isOptionEqualToValue={(option: any, value: any) => {
                  if (typeof option === 'string' || typeof value === 'string') {
                    return option === value;
                  }
                  return option?.id === value?.id;
                }}
                renderOption={(props: any, option: any) => (
                  <li {...props} key={option.id}>
                    {getStudentLabel(option)}
                  </li>
                )}
                renderInput={(params: any) => (
                  <AppFilterTextField
                    id='student-name-input'
                    {...params}
                    label='ชื่อ-สกุล นักเรียน'
                    placeholder='ค้นหาชื่อหรือนามสกุล'
                    slotProps={{
                      ...params.slotProps,
                      input: { ...params.slotProps?.input, ...(params.slotProps?.input ?? {}) },
                      inputLabel: { shrink: true },
                    }}
                  />
                )}
                noOptionsText='ไม่พบข้อมูล'
              />
            </FilterGrid>

            <FilterGrid id='student-list-classroom-filter' size={{ xs: 12, md: 3 }}>
              <AppFilterAutocomplete
                id='classroom'
                fullWidth
                disablePortal={false}
                value={defaultClassroom || null}
                options={sortedClassrooms}
                loading={loading}
                onChange={(_, newValue: any) => onHandleChange(_, newValue)}
                getOptionLabel={(option: any) => option?.name ?? ''}
                isOptionEqualToValue={(option: any, value: any) => {
                  if (!option || !value) return false;
                  return option.id === value.id;
                }}
                groupBy={(option: any) => option.department?.name}
                sx={{ '& .MuiAutocomplete-clearIndicator': { visibility: defaultClassroom ? 'visible' : 'hidden' } }}
                renderInput={(params: any) => (
                  <AppFilterTextField
                    id='classroom-input'
                    {...params}
                    label='ห้องเรียน'
                    placeholder='เลือกห้องเรียน'
                    error={(!classrooms || classrooms.length === 0) && !loading}
                    helperText={(!classrooms || classrooms.length === 0) && !loading ? 'ไม่พบข้อมูลห้องเรียน' : ''}
                    slotProps={{
                      ...params.slotProps,
                      input: { ...params.slotProps?.input, ...(params.slotProps?.input ?? {}) },
                      inputLabel: { shrink: true },
                    }}
                  />
                )}
                noOptionsText='ไม่พบข้อมูล'
              />
            </FilterGrid>

            <FilterGrid id='student-list-status-filter' size={{ xs: 12, md: 3 }}>
              <AppFilterFormControl fullWidth>
                <InputLabel id='student-status-label' shrink>
                  สถานะนักเรียน
                </InputLabel>
                <AppFilterSelect
                  id='student-status-select'
                  labelId='student-status-label'
                  value={studentStatus}
                  onChange={(e) => onStatusChange(e.target.value as string)}
                  displayEmpty
                  input={
                    <OutlinedInput
                      label='สถานะนักเรียน'
                      notched
                      endAdornment={
                        studentStatus ? (
                          <InputAdornment position='end' sx={{ mr: 1.5 }}>
                            <IconButton
                              id='clear-student-status-button'
                              size='small'
                              edge='end'
                              onClick={() => onStatusChange('')}
                              aria-label='ล้างสถานะนักเรียน'
                            >
                              <Close fontSize='small' />
                            </IconButton>
                          </InputAdornment>
                        ) : undefined
                      }
                    />
                  }
                >
                  <MenuItem value=''>ทุกสถานะ</MenuItem>
                  <MenuItem value='กำลังศึกษา'>เรียนอยู่</MenuItem>
                  <MenuItem value='จบการศึกษา'>จบการศึกษา</MenuItem>
                  <MenuItem value='ออกก่อนกำหนด'>ไม่เรียนแล้ว</MenuItem>
                </AppFilterSelect>
              </AppFilterFormControl>
            </FilterGrid>
          </Grid>
        </Box>
      </Grid>
    </Grid>
  );
});

export default TableHeader;
