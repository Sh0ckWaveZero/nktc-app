'use client';

import { DepartmentLabel } from '@/components/department-label';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Dialog, DialogActions, DialogContent, Grid, MenuItem } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { z } from 'zod';

import { AppTextField } from '@/@core/components/form';
import type { DepartmentItem, LevelItem, ProgramItem, ProgramPayload } from '@/hooks/queries/useDepartments';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { ContentSaveOutline, Plus } from '@/@core/components/icon/lucide';

interface ProgramFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData: ProgramItem | null;
  departments: DepartmentItem[];
  levels: LevelItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: ProgramPayload) => void;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
] as const;

const schema = z.object({
  programId: z.string().trim().min(1, 'กรุณากรอกรหัสสาขา'),
  name: z.string().trim().min(1, 'กรุณากรอกชื่อสาขา'),
  description: z.string().optional(),
  departmentId: z.string().optional(),
  levelId: z.string().optional(),
  status: z.string().min(1, 'กรุณาเลือกสถานะ'),
});

type ProgramFormValues = z.infer<typeof schema>;

const ProgramFormDialog = ({
  open,
  mode,
  initialData,
  departments,
  levels,
  isSubmitting,
  onClose,
  onSubmit,
}: ProgramFormDialogProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      programId: '',
      name: '',
      description: '',
      departmentId: '',
      levelId: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (!open) return;

    reset({
      programId: initialData?.programId ?? '',
      name: initialData?.name ?? '',
      description: initialData?.description ?? '',
      departmentId: initialData?.departmentId ?? '',
      levelId: initialData?.levelId ?? '',
      status: initialData?.status ?? 'active',
    });
  }, [initialData, open, reset]);

  const handleFormSubmit = (values: ProgramFormValues) => {
    onSubmit({
      programId: mode === 'create' ? values.programId.trim() : undefined,
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      departmentId: values.departmentId || undefined,
      levelId: values.levelId || undefined,
      status: values.status,
    });
  };

  return (
    <Dialog open={open} fullWidth maxWidth='sm' onClose={isSubmitting ? undefined : ignoreBackdropClose(onClose)}>
      <AppDialogTitle
        title={mode === 'create' ? 'เพิ่มสาขาวิชา' : 'แก้ไขข้อมูลสาขาวิชา'}
        isCloseDisabled={isSubmitting}
        onClose={onClose}
        closeId='close-program-form-button'
      />
      <DialogContent>
        <Box
          component='form'
          id='program-form'
          aria-label='แบบฟอร์มสาขาวิชา'
          noValidate
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <Grid container spacing={4}>
            <Controller
              name='programId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='program-form-code'
                    label='รหัสสาขา'
                    placeholder='เช่น P001'
                    required
                    disabled={mode === 'edit'}
                    error={Boolean(errors.programId)}
                    helperText={
                      errors.programId?.message || (mode === 'create' ? 'รหัสสาขาแก้ไขไม่ได้หลังสร้างแล้ว' : undefined)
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
                    id='program-form-name'
                    label='ชื่อสาขา'
                    placeholder='เช่น เทคโนโลยีสารสนเทศ'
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
                    id='program-form-description'
                    multiline
                    minRows={3}
                    label='คำอธิบาย'
                    placeholder='อธิบายรายละเอียดของสาขาวิชา'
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
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='program-form-department-id'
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
              name='levelId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='program-form-level-id'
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
                    id='program-form-status'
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
          id='cancel-program-form-button'
          onClick={onClose}
          disabled={isSubmitting}
        >
          ยกเลิก
        </Button>
        <Button
          startIcon={mode === 'create' ? <Plus /> : <ContentSaveOutline />}
          id='submit-program-form-button'
          type='submit'
          form='program-form'
          variant='contained'
          disabled={isSubmitting || !isValid || (mode === 'edit' && !isDirty)}
        >
          {mode === 'create' ? 'เพิ่มสาขาวิชา' : 'บันทึกการแก้ไข'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProgramFormDialog;
