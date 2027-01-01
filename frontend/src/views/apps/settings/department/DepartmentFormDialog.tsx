'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Dialog, DialogActions, DialogContent, Grid, MenuItem } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { z } from 'zod';

import { AppTextField } from '@/@core/components/form';
import type { DepartmentItem, DepartmentPayload } from '@/hooks/queries/useDepartments';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { ContentSaveOutline, Plus } from '@/@core/components/icon/lucide';

import DepartmentIconField from './department-icon-field';

export interface DepartmentHeadOption {
  id: string;
  label: string;
}

interface DepartmentFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData: DepartmentItem | null;
  teacherOptions?: DepartmentHeadOption[];
  supervisorOptions?: DepartmentHeadOption[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: DepartmentPayload) => void;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
] as const;

const schema = z.object({
  departmentId: z.string().trim().min(1, 'กรุณากรอกรหัสแผนก'),
  name: z.string().trim().min(1, 'กรุณากรอกชื่อแผนก'),
  icon: z.string().nullable().optional(),
  headTeacherId: z.string().optional(),
  supervisorTeacherId: z.string().optional(),
  description: z.string().optional(),
  status: z.string().min(1, 'กรุณาเลือกสถานะ'),
});

export type DepartmentFormValues = z.infer<typeof schema>;

const DepartmentFormDialog = ({
  open,
  mode,
  initialData,
  teacherOptions = [],
  supervisorOptions = [],
  isSubmitting,
  onClose,
  onSubmit,
}: DepartmentFormDialogProps) => {
  const [isProcessing, setProcessing] = useState(false);
  const isBusy = isSubmitting || isProcessing;
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      departmentId: '',
      name: '',
      headTeacherId: '',
      supervisorTeacherId: '',
      description: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (!open) return;

    reset({
      departmentId: initialData?.departmentId ?? '',
      name: initialData?.name ?? '',
      icon: initialData?.icon ?? null,
      headTeacherId: initialData?.headTeacherId ?? '',
      supervisorTeacherId: initialData?.supervisorTeacherId ?? '',
      description: initialData?.description ?? '',
      status: initialData?.status ?? 'active',
    });
  }, [initialData, open, reset]);

  const handleFormSubmit = (values: DepartmentFormValues) => {
    if (isBusy) return;
    const normalizedHeadId = values.headTeacherId?.trim() || null;
    const normalizedSupervisorId = values.supervisorTeacherId?.trim() || null;
    onSubmit({
      departmentId: mode === 'create' ? values.departmentId?.trim() || undefined : undefined,
      name: values.name.trim(),
      ...(values.icon !== (initialData?.icon ?? null) ? { icon: values.icon } : {}),
      ...(normalizedHeadId !== (initialData?.headTeacherId ?? null) ? { headTeacherId: normalizedHeadId } : {}),
      ...(normalizedSupervisorId !== (initialData?.supervisorTeacherId ?? null)
        ? { supervisorTeacherId: normalizedSupervisorId }
        : {}),
      description: values.description?.trim() || undefined,
      status: values.status,
    });
  };

  return (
    <Dialog open={open} fullWidth maxWidth='sm' onClose={isBusy ? undefined : ignoreBackdropClose(onClose)}>
      <AppDialogTitle
        title={mode === 'create' ? 'เพิ่มแผนกวิชา' : 'แก้ไขข้อมูลแผนกวิชา'}
        isCloseDisabled={isBusy}
        onClose={onClose}
        closeId='close-department-form-button'
      />
      <DialogContent>
        <Box
          component='form'
          id='department-form'
          aria-label='แบบฟอร์มแผนกวิชา'
          noValidate
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <Grid container spacing={4}>
            <Controller
              name='departmentId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='department-form-code'
                    label='รหัสแผนก'
                    placeholder='เช่น D011'
                    required
                    slotProps={{ input: { readOnly: mode === 'edit' } }}
                    error={Boolean(errors.departmentId)}
                    helperText={
                      errors.departmentId?.message || (mode === 'create' ? 'รหัสแผนกแก้ไขไม่ได้หลังสร้างแล้ว' : undefined)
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
                    id='department-form-name'
                    label='ชื่อแผนก'
                    placeholder='เช่น แผนกวิชาเทคโนโลยีสารสนเทศ'
                    required
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                  />
                </Grid>
              )}
            />

            <Grid size={12}>
              <DepartmentIconField onProcessing={setProcessing} control={control} disabled={isBusy} />
            </Grid>
            <Controller
              name='description'
              control={control}
              render={({ field }) => (
                <Grid size={12}>
                  <AppTextField
                    {...field}
                    id='department-form-description'
                    multiline
                    minRows={3}
                    label='คำอธิบาย'
                    placeholder='อธิบายขอบเขตหรือรายละเอียดของแผนกวิชา'
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message}
                  />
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
                    id='department-form-status'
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
            <Controller
              name='headTeacherId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='department-form-head-teacher'
                    select
                    label='หัวหน้าแผนก'
                    value={field.value ?? ''}
                    disabled={isBusy}
                    slotProps={{ select: { displayEmpty: true } }}
                  >
                    <MenuItem value=''>ยังไม่ระบุ</MenuItem>
                    {teacherOptions.map((teacher) => (
                      <MenuItem key={teacher.id} value={teacher.id}>
                        {teacher.label}
                      </MenuItem>
                    ))}
                  </AppTextField>
                </Grid>
              )}
            />
            <Controller
              name='supervisorTeacherId'
              control={control}
              render={({ field }) => (
                <Grid size={12}>
                  <AppTextField
                    {...field}
                    id='department-form-supervisor'
                    select
                    label='รองผู้อำนวยการผู้กำกับ'
                    value={field.value ?? ''}
                    disabled={isBusy}
                    slotProps={{ select: { displayEmpty: true } }}
                    helperText={
                      supervisorOptions.length === 0
                        ? 'สามารถกำหนดรายชื่อรองผู้อำนวยการได้ที่หน้าผังโครงสร้างวิทยาลัย'
                        : 'ใช้แสดงสายกำกับดูแลในผังโครงสร้างวิทยาลัย'
                    }
                  >
                    <MenuItem value=''>ยังไม่ระบุ</MenuItem>
                    {supervisorOptions.map((supervisor) => (
                      <MenuItem key={supervisor.id} value={supervisor.id}>
                        {supervisor.label}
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
          id='cancel-department-form-button'
          onClick={onClose}
          disabled={isBusy}
        >
          ยกเลิก
        </Button>
        <Button
          startIcon={mode === 'create' ? <Plus /> : <ContentSaveOutline />}
          id='submit-department-form-button'
          type='submit'
          form='department-form'
          variant='contained'
          disabled={isBusy || !isValid || (mode === 'edit' && !isDirty)}
        >
          {mode === 'create' ? 'เพิ่มแผนกวิชา' : 'บันทึกการแก้ไข'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DepartmentFormDialog;
