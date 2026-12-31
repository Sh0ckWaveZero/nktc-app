'use client';

import { DepartmentLabel } from '@/components/department-label';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Dialog, DialogActions, DialogContent, Grid, MenuItem } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { z } from 'zod';

import { AppTextField } from '@/@core/components/form';
import type { ClassroomItem, ClassroomPayload } from '@/hooks/queries/useClassrooms';
import type { DepartmentItem, LevelItem, ProgramItem } from '@/hooks/queries/useDepartments';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { ContentSaveOutline, Plus } from '@/@core/components/icon/lucide';

interface ClassroomFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData: ClassroomItem | null;
  departments: DepartmentItem[];
  programs: ProgramItem[];
  levels: LevelItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: ClassroomPayload) => void;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
] as const;

const schema = z.object({
  classroomId: z.string().trim().min(1, 'กรุณากรอกรหัสห้องเรียน'),
  name: z.string().trim().min(1, 'กรุณากรอกชื่อห้องเรียน'),
  description: z.string().optional(),
  departmentId: z.string().optional(),
  programId: z.string().optional(),
  levelId: z.string().optional(),
  status: z.string().min(1, 'กรุณาเลือกสถานะ'),
});

type ClassroomFormValues = z.infer<typeof schema>;

const ClassroomFormDialog = ({
  open,
  mode,
  initialData,
  departments,
  programs,
  levels,
  isSubmitting,
  onClose,
  onSubmit,
}: ClassroomFormDialogProps) => {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid, isDirty },
  } = useForm<ClassroomFormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      classroomId: '',
      name: '',
      description: '',
      departmentId: '',
      programId: '',
      levelId: '',
      status: 'active',
    },
  });

  const selectedDepartmentId = watch('departmentId');
  const filteredPrograms = selectedDepartmentId
    ? programs.filter((program) => !program.departmentId || program.departmentId === selectedDepartmentId)
    : programs;

  useEffect(() => {
    if (!open) return;

    reset({
      classroomId: initialData?.classroomId ?? '',
      name: initialData?.name ?? '',
      description: initialData?.description ?? '',
      departmentId: initialData?.departmentId ?? '',
      programId: initialData?.programId ?? '',
      levelId: initialData?.levelId ?? '',
      status: initialData?.status ?? 'active',
    });
  }, [initialData, open, reset]);

  const handleFormSubmit = (values: ClassroomFormValues) => {
    onSubmit({
      classroomId: mode === 'create' ? values.classroomId.trim() : undefined,
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      departmentId: values.departmentId || undefined,
      programId: values.programId || undefined,
      levelId: values.levelId || undefined,
      status: values.status,
    });
  };

  return (
    <Dialog open={open} fullWidth maxWidth='sm' onClose={isSubmitting ? undefined : ignoreBackdropClose(onClose)}>
      <AppDialogTitle
        title={mode === 'create' ? 'เพิ่มห้องเรียน' : 'แก้ไขข้อมูลห้องเรียน'}
        isCloseDisabled={isSubmitting}
        onClose={onClose}
        closeId='close-classroom-form-button'
      />
      <DialogContent>
        <Box
          component='form'
          id='classroom-form'
          aria-label='แบบฟอร์มห้องเรียน'
          noValidate
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <Grid container spacing={4}>
            <Controller
              name='classroomId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='classroom-form-code'
                    label='รหัสห้องเรียน'
                    placeholder='เช่น CR001'
                    required
                    disabled={mode === 'edit'}
                    error={Boolean(errors.classroomId)}
                    helperText={
                      errors.classroomId?.message || (mode === 'create' ? 'รหัสห้องเรียนแก้ไขไม่ได้หลังสร้างแล้ว' : undefined)
                    }
                  />
                </Grid>
              )}
            />

            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='classroom-form-name'
                    label='ชื่อห้องเรียน'
                    placeholder='เช่น ปวช.1/1-เทคโนโลยีสารสนเทศ'
                    required
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                  />
                </Grid>
              )}
            />

            <Controller
              name='description'
              control={control}
              render={({ field }) => (
                <Grid size={12}>
                  <AppTextField
                    {...field}
                    id='classroom-form-description'
                    multiline
                    minRows={3}
                    label='คำอธิบาย'
                    placeholder='อธิบายรายละเอียดของห้องเรียน'
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message}
                  />
                </Grid>
              )}
            />

            <Controller
              name='departmentId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <AppTextField
                    {...field}
                    id='classroom-form-department-id'
                    select
                    label='แผนก'
                    error={Boolean(errors.departmentId)}
                    helperText={errors.departmentId?.message}
                  >
                    <MenuItem value=''>ไม่ระบุแผนก</MenuItem>
                    {departments.map((department) => (
                      <MenuItem key={department.id} value={department.id}>
                        <DepartmentLabel department={department} />
                      </MenuItem>
                    ))}
                  </AppTextField>
                </Grid>
              )}
            />

            <Controller
              name='programId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <AppTextField
                    {...field}
                    id='classroom-form-program-id'
                    select
                    label='สาขาวิชา'
                    error={Boolean(errors.programId)}
                    helperText={errors.programId?.message}
                  >
                    <MenuItem value=''>ไม่ระบุสาขา</MenuItem>
                    {filteredPrograms.map((program) => (
                      <MenuItem key={program.id} value={program.id}>
                        {program.name}
                      </MenuItem>
                    ))}
                  </AppTextField>
                </Grid>
              )}
            />

            <Controller
              name='levelId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <AppTextField
                    {...field}
                    id='classroom-form-level-id'
                    select
                    label='ระดับชั้น'
                    error={Boolean(errors.levelId)}
                    helperText={errors.levelId?.message}
                  >
                    <MenuItem value=''>ไม่ระบุระดับชั้น</MenuItem>
                    {levels.map((level) => (
                      <MenuItem key={level.id} value={level.id}>
                        {level.levelName}
                      </MenuItem>
                    ))}
                  </AppTextField>
                </Grid>
              )}
            />

            <Controller
              name='status'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='classroom-form-status'
                    select
                    label='สถานะ'
                    required
                    error={Boolean(errors.status)}
                    helperText={errors.status?.message}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </AppTextField>
                </Grid>
              )}
            />
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          variant='outlined'
          color='inherit'
          id='cancel-classroom-form-button'
          onClick={onClose}
          disabled={isSubmitting}
        >
          ยกเลิก
        </Button>
        <Button
          startIcon={mode === 'create' ? <Plus /> : <ContentSaveOutline />}
          id='submit-classroom-form-button'
          type='submit'
          form='classroom-form'
          variant='contained'
          disabled={isSubmitting || !isValid || (mode === 'edit' && !isDirty)}
        >
          {mode === 'create' ? 'เพิ่มห้องเรียน' : 'บันทึกการแก้ไข'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ClassroomFormDialog;
